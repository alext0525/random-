import os
import shutil
import subprocess
import sys
import tempfile
import time
import unittest
import urllib.error
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import spacescan as sc

APP = sc.__file__
WIN = os.name == "nt"


KB4 = 4096   # one disk block, so size and space on disk are the same


def write(path, size):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(b"0" * size)


def attrib(flag, path):
    subprocess.run(["attrib", flag, path], check=True)


def scan(path):
    job = sc.Job(os.path.abspath(path))
    sc.run_job(job)
    return job


def names(v):
    return {k["name"]: k for k in v["children"]}


class ScanTests(unittest.TestCase):
    def setUp(self):
        self.d = os.path.realpath(tempfile.mkdtemp())
        if WIN:
            self.addCleanup(shutil.rmtree, sc.long_path(self.d), True)
        else:   # shutil can't delete the very deep tree
            self.addCleanup(subprocess.run, ["rm", "-rf", self.d])

    def p(self, *parts):
        return os.path.join(self.d, *parts)

    def test_hidden_counted_by_default_and_reported_when_left_out(self):
        write(self.p(".secret", "in", "a.bin"), 5 * KB4)
        write(self.p("docs", "b.pdf"), KB4)
        if WIN:
            attrib("+h", self.p(".secret"))
        job = scan(self.d)
        shown = sc.view(job, job.root, True, False)
        self.assertEqual((shown["size"], shown["hiddenLeftOut"]), (6 * KB4, 0))
        less = sc.view(job, job.root, False, False)
        self.assertEqual((less["size"], less["hiddenLeftOut"]), (KB4, 5 * KB4))
        self.assertNotIn(".secret", names(less))
        self.assertEqual(sum(shown["types"]), 6 * KB4)
        self.assertEqual(sum(less["types"]), KB4)
        self.assertEqual([f["name"] for f in sc.biggest(job, False)], ["b.pdf"])
        self.assertEqual([f["name"] for f in sc.biggest(job, True)], ["a.bin", "b.pdf"])

    def test_hard_links_counted_once(self):
        write(self.p("a.dll"), 10 * KB4)
        os.link(self.p("a.dll"), self.p("b.dll"))
        job = scan(self.d)
        self.assertEqual((job.root.l, job.linked, job.files), (10 * KB4, 10 * KB4, 2))

    def test_cloud_only_files_are_separate(self):
        write(self.p("OneDrive", "cloud.mp4"), 9 * KB4)
        write(self.p("OneDrive", "local.mp4"), KB4)
        real = sc.attrs_of
        if WIN:
            attrib("+o", self.p("OneDrive", "cloud.mp4"))
        else:
            sc.attrs_of = lambda st: sc.ATTR_RECALL_ON_DATA_ACCESS if st.st_size == 9 * KB4 else 0
        try:
            job = scan(self.d)
        finally:
            sc.attrs_of = real
        one = names(sc.view(job, job.root, True, False))["OneDrive"]
        self.assertEqual((one["size"], one["cloud"]), (KB4, 9 * KB4))
        self.assertEqual(sc.view(job, job.root, True, True)["size"], 10 * KB4)

    def test_very_deep_and_long_paths(self):
        depth = 60 if WIN else 1500
        cur, base = sc.long_path(self.p("deep")), os.getcwd()
        os.mkdir(cur)
        if WIN:
            for _ in range(depth):
                cur += "\\folder"
                os.mkdir(cur)
            with open(cur + "\\end.txt", "wb") as f:
                f.write(b"0" * KB4)
        else:
            os.chdir(cur)
            for _ in range(depth):
                os.mkdir("d")
                os.chdir("d")
            with open("end.txt", "wb") as f:
                f.write(b"0" * KB4)
            os.chdir(base)
        job = scan(self.d)
        self.assertIsNone(job.error)
        self.assertEqual((job.root.l, job.denied, job.root.done), (KB4, 0, True))

    def test_crash_is_reported(self):
        job = sc.Job(self.d)
        job.list_folder = lambda p: 1 / 0
        sc.run_job(job)
        self.assertIn("ZeroDivisionError", job.error)
        self.assertFalse(job.running)

    def test_stop_keeps_partial_results(self):
        for i in range(200):
            write(self.p(f"d{i}", "x"), KB4)
        job = sc.Job(self.d)
        real = job.list_folder

        def stop_soon(p):
            if job.files > 20:
                job.cancel.set()
            return real(p)
        job.list_folder = stop_soon
        sc.run_job(job)
        self.assertTrue(job.stopped and not job.root.done)
        self.assertTrue(0 < job.root.l < 200 * KB4)

    def test_unreadable_folder_is_flagged(self):
        write(self.p("locked", "x"), 10)
        job = sc.Job(self.d)
        real = job.list_folder

        def deny(p):
            if p.endswith("locked"):
                raise PermissionError
            return real(p)
        job.list_folder = deny
        sc.run_job(job)
        self.assertEqual(names(sc.view(job, job.root, True, False))["locked"]["denied"], 1)

    def test_many_files_and_folders_are_grouped_without_losing_bytes(self):
        for i in range(sc.MAX_FILES_PER_DIR + 50):
            write(self.p("many", f"f{i}"), i + 1)
        for i in range(sc.MAX_ITEMS_SENT + 20):
            write(self.p("wide", f"d{i}", "x"), 3)
        job = scan(self.d)
        for sub in ("many", "wide"):
            v = sc.view(job, sc.find(job, self.p(sub)), True, False)
            self.assertEqual(sum(k["size"] for k in v["children"]), v["size"])
            self.assertLessEqual(len(v["children"]), sc.MAX_ITEMS_SENT + 1)

    def test_find_stays_inside_the_scan(self):
        write(self.p("a", "b", "c.txt"), 1)
        write(self.p("a2", "c.txt"), 1)
        job = scan(self.p("a"))
        self.assertEqual(sc.path_of(job, sc.find(job, self.p("a", "b"))), self.p("a", "b"))
        self.assertIsNone(sc.find(job, self.p("a2")))
        self.assertIsNone(sc.find(job, self.d))

    @unittest.skipUnless(WIN, "Windows only")
    def test_compressed_files_count_what_they_use(self):
        for how in ([], ["/exe:lzx"]):
            name = self.p(f"a{len(how)}", "a.exe")
            write(name, 1000 * KB4)
            subprocess.run(["compact", "/c", *how, name], check=True, stdout=subprocess.DEVNULL)
            self.assertLess(scan(os.path.dirname(name)).root.l, 500 * KB4, how)

    @unittest.skipUnless(WIN, "Windows only")
    def test_junctions_are_not_followed(self):
        write(self.p("real", "a.bin"), KB4)
        subprocess.run(["cmd", "/c", "mklink", "/J", self.p("link"), self.p("real")], check=True)
        self.assertEqual(scan(self.d).root.l, KB4)


class ServerTests(unittest.TestCase):
    PORT = 18765

    @classmethod
    def setUpClass(cls):
        exe = os.environ.get("SPACESCAN_EXE")
        cls.proc = subprocess.Popen(([exe] if exe else [sys.executable, APP]) + [str(cls.PORT), "--no-browser"],
                                    stdout=subprocess.DEVNULL)
        for _ in range(150):
            try:
                cls.get("/")
                break
            except OSError:
                time.sleep(0.2)

    @classmethod
    def tearDownClass(cls):
        cls.proc.kill()

    @classmethod
    def get(cls, path, method="GET", **headers):
        r = urllib.request.Request(f"http://127.0.0.1:{cls.PORT}{path}", method=method,
                                   headers={k.replace("_", "-"): v for k, v in headers.items()})
        return urllib.request.urlopen(r, timeout=10)

    def refused(self, *a, **k):
        with self.assertRaises(urllib.error.HTTPError) as e:
            self.get(*a, **k)
        self.assertEqual(e.exception.code, 403)

    def test_1_page_and_places(self):
        self.assertIn(b"SpaceScan", self.get("/").read())
        self.assertIn(b"drives", self.get("/api/places").read())

    def test_2_other_websites_are_refused(self):
        self.refused("/api/places", Host="evil.example")
        self.refused("/", Host="evil.example")
        self.refused("/api/stop", "POST", Origin="https://evil.example")
        self.refused("/api/places", Sec_Fetch_Site="cross-site")

    def test_3_quits_after_last_tab_closes(self):
        tab = self.get("/api/live")
        time.sleep(sc.CLOSE_GRACE + 3)
        self.assertIsNone(self.proc.poll(), "must stay alive while a tab is open")
        tab.close()
        self.proc.wait(timeout=20)


if __name__ == "__main__":

    unittest.main(verbosity=2)
