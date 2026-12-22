#!/usr/bin/env python3
"""SpaceScan: read-only disk usage treemap. Run: python spacescan.py"""
import heapq
import json
import os
import queue
import shutil
import stat
import struct
import subprocess
import sys
import threading
import time
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

PORT = 8765
MAX_FILES_PER_DIR = 300   # keep the biggest files per folder, lump the rest
MAX_ITEMS_SENT = 400      # most entries sent to the page for one folder
MAX_BIGGEST = 500         # biggest files remembered per scan
MAX_CACHED_SCANS = 6
# Folders read at the same time, as most of a scan is waiting for the disk. Elsewhere than on
# Windows every file needs its own call, and Python threads then only slow each other down.
READERS = 8 if os.name == "nt" else 1
LINK_CHECK_MIN = 16 * 1024  # Windows: smallest file worth checking for hard links

# Windows file attributes
ATTR_HIDDEN = 0x2
ATTR_SYSTEM = 0x4
ATTR_OFFLINE = 0x1000
ATTR_RECALL_ON_OPEN = 0x40000
ATTR_RECALL_ON_DATA_ACCESS = 0x400000  # OneDrive "online-only" placeholder
CLOUD_MASK = ATTR_OFFLINE | ATTR_RECALL_ON_OPEN | ATTR_RECALL_ON_DATA_ACCESS
ATTR_DIRECTORY = 0x10
ATTR_REPARSE = 0x400
TAG_JUNCTION = 0xA0000003
TAG_SYMLINK = 0xA000000C

WINDOWS = os.name == "nt"

# File types. The page has a colour and a name for each index.
TYPES = [
    "mp4 mkv avi mov wmv m4v webm flv mpg mpeg ts m2ts vob",
    "jpg jpeg png gif heic heif webp bmp tif tiff raw cr2 cr3 nef arw dng psd svg ico",
    "pdf doc docx xls xlsx ppt pptx txt md rtf odt ods odp csv epub pst ost one msg eml",
    "zip rar 7z tar gz bz2 xz zst cab iso img vhd vhdx vmdk vdi wim esd bak",
    "mp3 wav flac aac ogg m4a wma opus aiff mid",
    "py js ts jsx tsx java c cpp h cs go rs rb php html css json xml yaml yml sql db sqlite log ipynb",
    "exe dll sys msi msix appx drv ocx mui bin dat pak cat manifest pdb lib so node jar apk etl evtx mum",
]
OTHER = len(TYPES)
EXT_TYPE = {}
for _i, _exts in enumerate(TYPES):
    for _x in _exts.split():
        EXT_TYPE.setdefault(_x, _i)


def type_of(name):
    return EXT_TYPE.get(name.rpartition(".")[2].lower(), OTHER)


def attrs_of(st):
    return getattr(st, "st_file_attributes", 0)


def long_path(p):
    r"""Windows: \\?\ form, so paths over 260 characters can be read."""
    if not WINDOWS or p.startswith("\\\\?\\"):
        return p
    return "\\\\?\\UNC\\" + p[2:] if p.startswith("\\\\") else "\\\\?\\" + p


class Node:
    """A folder. l/c = local/cloud-only bytes; hl/hc = the part of those inside hidden items.

    t/ht = local bytes per file type (all / the hidden part).
    files = [(name, bytes, is_cloud, is_hidden)], biggest first.
    """
    __slots__ = ("name", "l", "c", "hl", "hc", "cnt", "dn", "hidden", "dirs", "files",
                 "rest", "parent", "left", "t", "ht")

    def __init__(self, name, parent=None, hidden=False):
        self.name, self.parent, self.hidden = name, parent, hidden
        self.l = self.c = self.hl = self.hc = self.cnt = self.dn = 0
        self.dirs = self.files = ()
        self.rest = None      # (count, l, c, hl, hc) of files beyond MAX_FILES_PER_DIR
        self.t = self.ht = None
        self.left = 1         # this folder plus its subfolders still to be read; 0 = finished

    @property
    def done(self):
        return self.left == 0


class Job:
    def __init__(self, path):
        self.path = path
        self.root = Node(path)
        self.cancel = threading.Event()
        self.running = True
        self.stopped = False
        self.error = None
        self.files = 0
        self.denied = 0
        self.linked = 0        # bytes not counted again because of hard links
        self.links = set()     # link ids seen so far
        self.list_folder = lister_for(path)
        self.biggest = []      # heap of (bytes, sequence, folder node, name, hidden)
        self.finished = None
        self.last_used = time.time()


def key(p):
    return os.path.normcase(os.path.abspath(p))


def path_of(job, node):
    parts = []
    while node.parent:
        parts.append(node.name)
        node = node.parent
    return os.path.join(job.path, *reversed(parts))


def find(job, path):
    """Folder node for a path inside the scan, or None."""
    base, want = key(job.path), key(path)
    if want == base:
        return job.root
    prefix = base if base.endswith(os.sep) else base + os.sep
    if not want.startswith(prefix):
        return None
    node = job.root
    for part in want[len(prefix):].split(os.sep):
        node = next((d for d in node.dirs if os.path.normcase(d.name) == part), None)
        if node is None:
            return None
    return node


# ---------------------------------------------------------------- scanning

def add_types(old, new):
    if not new:
        return old
    out = old or [0] * (OTHER + 1)
    for i, b in new.items():
        out[i] += b
    return out


def propagate(node, l, c, hl, hc, cnt, t, ht):
    n = node
    while n:
        n.l += l
        n.c += c
        n.hl += hl
        n.hc += hc
        n.cnt += cnt
        n.t = add_types(n.t, t)
        n.ht = add_types(n.ht, ht)
        if n.hidden:
            hl, hc, ht = l, c, t
        n = n.parent


# list_folder(path) yields (name, is_dir, is_hidden, is_cloud, bytes, link_id) and skips links to
# other places. bytes = space used on this disk, or the full size for cloud-only files.
# link_id is the same for every name of one file, or None when there can be only one name.

def list_portable(path):
    with os.scandir(long_path(path)) as it:
        entries = list(it)
    for e in entries:
        try:
            if e.is_symlink():
                continue
            is_dir = e.is_dir(follow_symlinks=False)
            st = e.stat(follow_symlinks=False)
        except OSError:
            continue
        if getattr(st, "st_reparse_tag", 0) == TAG_JUNCTION or not (is_dir or stat.S_ISREG(st.st_mode)):
            continue
        a = attrs_of(st)
        hidden = bool(a & (ATTR_HIDDEN | ATTR_SYSTEM)) if WINDOWS else e.name.startswith(".")
        link = (st.st_dev, st.st_ino) if st.st_nlink > 1 and st.st_ino else None
        yield e.name, is_dir, hidden, bool(a & CLOUD_MASK), st.st_size, link


if WINDOWS:
    import ctypes
    from ctypes import wintypes

    k32 = ctypes.WinDLL("kernel32", use_last_error=True)
    k32.CreateFileW.restype = wintypes.HANDLE
    k32.CreateFileW.argtypes = [wintypes.LPCWSTR, wintypes.DWORD, wintypes.DWORD, wintypes.LPVOID,
                                wintypes.DWORD, wintypes.DWORD, wintypes.HANDLE]
    k32.GetFileInformationByHandleEx.argtypes = [wintypes.HANDLE, ctypes.c_int, wintypes.LPVOID, wintypes.DWORD]
    k32.CloseHandle.argtypes = [wintypes.HANDLE]
    k32.GetCompressedFileSizeW.restype = wintypes.DWORD
    k32.GetCompressedFileSizeW.argtypes = [wintypes.LPCWSTR, ctypes.POINTER(wintypes.DWORD)]
    INVALID_HANDLE = wintypes.HANDLE(-1).value
    # FILE_ID_BOTH_DIR_INFO: next, index, 4 times, size, allocated, attributes, name bytes,
    # reparse tag, short name, file id; the name follows at byte 104
    DIR_INFO = struct.Struct("<II32xqqIII28xq")
    DIR_BUFFER = 256 * 1024

    def on_disk(path, size):
        """Space used by a file that Windows keeps compressed (its listing says 0)."""
        high = wintypes.DWORD()
        low = k32.GetCompressedFileSizeW(long_path(path), ctypes.byref(high))
        if low == 0xFFFFFFFF and ctypes.get_last_error():
            return size
        return (high.value << 32) + low

    def list_ntfs(path):
        """Like list_portable, but with real space used and link ids, and without opening files."""
        h = k32.CreateFileW(long_path(path), 1, 7, None, 3, 0x02000000, None)
        if h == INVALID_HANDLE:
            raise ctypes.WinError(ctypes.get_last_error())
        buf = ctypes.create_string_buffer(DIR_BUFFER)
        try:
            while k32.GetFileInformationByHandleEx(h, 10, buf, DIR_BUFFER):
                raw, at = buf.raw, 0
                while True:
                    step, _, size, alloc, a, name_len, tag, ident = DIR_INFO.unpack_from(raw, at)
                    name = raw[at + 104:at + 104 + name_len].decode("utf-16-le", "surrogatepass")
                    is_dir = bool(a & ATTR_DIRECTORY)
                    if not (name in (".", "..") or a & ATTR_REPARSE and tag in (TAG_JUNCTION, TAG_SYMLINK)):
                        cloud = bool(a & CLOUD_MASK)
                        if cloud:
                            alloc = size
                        elif not is_dir and alloc == 0 and size >= 4096:
                            alloc = on_disk(os.path.join(path, name), size)
                        yield (name, is_dir, bool(a & (ATTR_HIDDEN | ATTR_SYSTEM)), cloud, alloc,
                               ident if alloc >= LINK_CHECK_MIN and not is_dir else None)
                    if not step:
                        break
                    at += step
            err = ctypes.get_last_error()
            if err != 18:   # 18 = no more files
                raise ctypes.WinError(err)
        finally:
            k32.CloseHandle(h)

    def filesystem(path):
        name = ctypes.create_unicode_buffer(64)
        root = os.path.splitdrive(path)[0] + "\\"
        ok = k32.GetVolumeInformationW(root, None, 0, None, None, None, name, 64)
        return name.value if ok else ""


def lister_for(path):
    return list_ntfs if WINDOWS and filesystem(path) == "NTFS" else list_portable


def add_folder(job, node, path, entries):
    """Record what was read in one folder (None = no access); returns its subfolders."""
    if entries is None:
        n = node
        while n:
            n.dn += 1
            n = n.parent
        job.denied += 1
        return []
    l = c = hl = hc = 0
    t, ht = {}, {}
    files, subs = [], []
    for name, is_dir, hidden, cloud, size, link in entries:
        if is_dir:
            subs.append((Node(name, node, hidden), os.path.join(path, name)))
            continue
        if cloud:
            c += size
            if hidden:
                hc += size
        else:
            if link is not None:
                if link in job.links:      # another name for a file counted before
                    job.linked += size
                    size = 0
                else:
                    job.links.add(link)
            l += size
            k = type_of(name)
            t[k] = t.get(k, 0) + size
            if hidden:
                hl += size
                ht[k] = ht.get(k, 0) + size
            big = job.biggest
            if len(big) < MAX_BIGGEST:
                heapq.heappush(big, (size, job.files + len(files), node, name, hidden))
            elif size > big[0][0]:
                heapq.heapreplace(big, (size, job.files + len(files), node, name, hidden))
        files.append((name, size, cloud, hidden))
    files.sort(key=lambda f: -f[1])
    rest = files[MAX_FILES_PER_DIR:]
    if rest:
        node.rest = (len(rest),
                     sum(f[1] for f in rest if not f[2]), sum(f[1] for f in rest if f[2]),
                     sum(f[1] for f in rest if not f[2] and f[3]),
                     sum(f[1] for f in rest if f[2] and f[3]))
    node.files = tuple(files[:MAX_FILES_PER_DIR])
    node.dirs = tuple(s[0] for s in subs)
    job.files += len(files)
    propagate(node, l, c, hl, hc, len(files), t, ht)
    return subs


def reader(job, todo, results):
    while True:
        task = todo.get()
        if task is None:
            return
        node, path = task
        try:
            entries = list(job.list_folder(path))
        except OSError:
            entries = None
        except Exception as e:
            entries = e
        results.put((node, path, entries))


def scan(job):
    """Readers wait for the disk; this thread alone updates the tree."""
    todo, results = queue.SimpleQueue(), queue.SimpleQueue()
    for _ in range(READERS):
        threading.Thread(target=reader, args=(job, todo, results), daemon=True).start()
    stack, busy = [(job.root, job.path)], 0
    try:
        while (stack or busy) and not job.cancel.is_set():
            while stack and busy < READERS * 4:
                todo.put(stack.pop())
                busy += 1
            node, path, entries = results.get()
            busy -= 1
            if isinstance(entries, Exception):
                raise entries
            subs = add_folder(job, node, path, entries)
            stack.extend(reversed(subs))
            node.left += len(subs) - 1
            while node.left == 0 and node.parent:
                node = node.parent
                node.left -= 1
    finally:
        for _ in range(READERS):
            todo.put(None)


def run_job(job):
    try:
        scan(job)
    except Exception as e:
        job.error = f"{type(e).__name__}: {e}"
    finally:
        job.links = set()
        job.stopped = job.cancel.is_set()
        job.finished = time.time()
        job.running = False


jobs = {}
jobs_lock = threading.Lock()


def start_job(path, force):
    k = key(path)
    with jobs_lock:
        old = jobs.get(k)
        if old and not force and (old.running or not (old.stopped or old.error)):
            old.last_used = time.time()
            return old, True
        if old:
            old.cancel.set()
        job = Job(os.path.abspath(path))
        jobs[k] = job
        while len(jobs) > MAX_CACHED_SCANS:
            victim = min((j for j in jobs.values() if not j.running and j is not job),
                         key=lambda j: j.last_used, default=None)
            if not victim:
                break
            jobs.pop(key(victim.path))
    threading.Thread(target=run_job, args=(job,), daemon=True).start()
    return job, False


# ---------------------------------------------------------------- what the page sees

def item(name, l, c, show_cloud, **extra):
    return {"name": name, "size": l + (c if show_cloud else 0), "cloud": c, **extra}


def node_types(n, show_hidden):
    t = n.t or [0] * (OTHER + 1)
    if show_hidden or not n.ht:
        return list(t)
    return [a - b for a, b in zip(t, n.ht)]


def folder_item(n, path, show_hidden, show_cloud):
    l, c = (n.l, n.c) if show_hidden else (n.l - n.hl, n.c - n.hc)
    types = node_types(n, show_hidden)
    return item(n.name, l, c, show_cloud, path=path, dir=True, denied=n.dn, busy=not n.done,
                type=max(range(len(types)), key=types.__getitem__) if any(types) else OTHER)


def is_drive(path):
    return os.path.dirname(path) == path


def disk_usage(path):
    try:
        u = shutil.disk_usage(path)
        return {"total": u.total, "used": u.total - u.free}
    except OSError:
        return None


def view(job, node, show_hidden, show_cloud):
    base = path_of(job, node)
    kids = [folder_item(d, os.path.join(base, d.name), show_hidden, show_cloud)
            for d in node.dirs if show_hidden or not d.hidden]
    for name, size, cloud, hidden in node.files:
        if show_hidden or not hidden:
            kids.append(item(name, 0 if cloud else size, size if cloud else 0, show_cloud,
                             path=os.path.join(base, name), type=type_of(name)))
    if node.rest:
        n, l, c, hl, hc = node.rest
        if not show_hidden:
            l, c = l - hl, c - hc
        kids.append(item(f"{n:,} smaller files", l, c, show_cloud, type=OTHER, group=True))
    kids = [k for k in kids if k["size"] > 0 or k["cloud"] > 0 or k.get("denied")]
    if node is job.root and is_drive(job.path) and node.done and not job.error:
        d = disk_usage(job.path)
        gap = d["used"] - node.l if d else 0
        if d and gap > d["used"] * 0.005:
            kids.append(item("Not accounted for", gap, 0, show_cloud, type=OTHER, special=True))
    kids.sort(key=lambda k: (-k["size"], -k["cloud"]))
    if len(kids) > MAX_ITEMS_SENT:
        tail = kids[MAX_ITEMS_SENT:]
        kids = kids[:MAX_ITEMS_SENT]
        size, cloud = sum(k["size"] for k in tail), sum(k["cloud"] for k in tail)
        kids.append({"name": f"{len(tail):,} smaller items", "size": size, "cloud": cloud,
                     "type": OTHER, "group": True})
    v = folder_item(node, base, show_hidden, show_cloud)
    v.update(children=kids, count=node.cnt, types=node_types(node, show_hidden),
             hiddenLeftOut=0 if show_hidden else node.hl)
    return v


def biggest(job, show_hidden):
    out = []
    for size, _, node, name, hidden in sorted(list(job.biggest), key=lambda b: -b[0]):
        n = node
        while n and not hidden:
            hidden, n = n.hidden, n.parent
        if size and (show_hidden or not hidden):
            folder = path_of(job, node)
            out.append({"name": name, "path": os.path.join(folder, name), "folder": folder,
                        "size": size, "cloud": 0, "type": type_of(name)})
            if len(out) == 100:
                break
    return out


def places():
    if WINDOWS:
        roots = [f"{d}:\\" for d in "ABCDEFGHIJKLMNOPQRSTUVWXYZ" if os.path.exists(f"{d}:\\")]
    else:
        roots = ["/"]
    home = os.path.expanduser("~")
    folders = [home] + [os.path.join(home, f) for f in
                        ("Downloads", "Documents", "Desktop", "Pictures", "Videos")]
    with jobs_lock:
        saved = {k: j.finished for k, j in jobs.items()
                 if not (j.running or j.stopped or j.error)}
    now = time.time()

    def place(path, name):
        done = saved.get(key(path))
        return {"path": path, "name": name, "age": now - done if done else None}
    return {"drives": [{**place(r, f"Drive {r[:2]}" if WINDOWS else r), "disk": disk_usage(r)}
                       for r in roots],
            "folders": [place(f, "Home folder" if f == home else os.path.basename(f))
                        for f in folders if os.path.isdir(f)]}


def reveal(path):
    """Show a file or folder in the system file manager. Never opens the file itself."""
    folder = path if os.path.isdir(path) else os.path.dirname(path)
    if WINDOWS:
        # Full path, so a stray explorer.exe next to the app is never run instead.
        # explorer needs exactly this quoting; Windows paths cannot contain quotes.
        exe = os.path.join(os.environ.get("SystemRoot", "C:\\Windows"), "explorer.exe")
        subprocess.Popen(f'"{exe}" ' + (f'"{path}"' if folder == path else f'/select,"{path}"'))
    elif sys.platform == "darwin":
        subprocess.Popen(["open", "-R", path])
    else:
        subprocess.Popen(["xdg-open", folder])


# ---------------------------------------------------------------- quitting with the tab

# The exe has no window. Each open tab holds one connection to /api/live, and the app quits
# shortly after the last one closes. A connection survives sleep and throttled background tabs.
tabs = {"open": 0, "seen": False}
tabs_lock = threading.Lock()
CLOSE_GRACE = 6      # seconds; a page refresh reconnects well within this
START_LIMIT = 180    # quit if no tab ever connects


def watchdog():
    idle = 0
    while True:
        time.sleep(1)
        idle = 0 if tabs["open"] else idle + 1
        if idle > (CLOSE_GRACE if tabs["seen"] else START_LIMIT):
            os._exit(0)


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def reply(self, body, ctype, code=200):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Frame-Options", "DENY")
        self.end_headers()
        self.wfile.write(body)

    def send_json(self, obj, code=200):
        self.reply(json.dumps(obj).encode(), "application/json", code)

    def from_our_page(self):
        """Refuse other websites: they must not read file names or start scans."""
        port = self.server.server_address[1]
        ours = {f"127.0.0.1:{port}", f"localhost:{port}"}
        origin = self.headers.get("Origin")
        return (self.headers.get("Host") in ours
                and (origin is None or origin in {"http://" + h for h in ours})
                and self.headers.get("Sec-Fetch-Site", "none") in ("none", "same-origin"))

    def live(self):
        with tabs_lock:
            tabs["open"] += 1
            tabs["seen"] = True
        try:
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream")
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            while True:
                self.wfile.write(b":\n\n")
                time.sleep(1)
        except OSError:
            pass
        finally:
            with tabs_lock:
                tabs["open"] -= 1

    def do_GET(self):
        self.route("GET")

    def do_POST(self):
        self.route("POST")

    def route(self, method):
        url = urlparse(self.path)
        q = {k: v[0] for k, v in parse_qs(url.query, errors="surrogatepass").items()}
        hidden, cloud = q.get("hidden") == "1", q.get("cloud") == "1"
        page = url.path == "/"
        if not self.from_our_page() and not (page and "Origin" not in self.headers
                                             and self.headers.get("Host", "").startswith(("127.0.0.1:", "localhost:"))):
            return self.send_json({"error": "Refused"}, 403)
        if (url.path in ("/api/scan", "/api/stop", "/api/reveal")) != (method == "POST"):
            return self.send_json({"error": "Wrong method"}, 405)
        if page:
            base = getattr(sys, "_MEIPASS", os.path.dirname(os.path.abspath(__file__)))
            with open(os.path.join(base, "index.html"), "rb") as f:
                return self.reply(f.read(), "text/html; charset=utf-8")
        if url.path == "/api/live":
            return self.live()
        if url.path == "/api/places":
            return self.send_json(places())
        if url.path == "/api/scan":
            path = q.get("path", "").strip().strip('"')
            if len(path) == 2 and path[1] == ":":
                path += "\\"     # "C:" alone means the current folder on C:
            if not path or not os.path.isdir(path):
                return self.send_json({"error": "That folder doesn't exist."}, 400)
            job, reused = start_job(path, q.get("force") == "1")
            return self.send_json({"scan": job.path, "reused": reused})

        with jobs_lock:
            job = jobs.get(key(q.get("scan") or "."))
        if not job:
            return self.send_json({"error": "No scan"}, 404)
        job.last_used = time.time()
        if url.path == "/api/status":
            return self.send_json({
                "running": job.running, "stopped": job.stopped, "error": job.error,
                "files": job.files, "denied": job.denied, "linked": job.linked,
                "age": time.time() - job.finished if job.finished else None,
                "disk": disk_usage(job.path) if is_drive(job.path) else None})
        if url.path == "/api/stop":
            job.cancel.set()
            return self.send_json({"ok": True})
        if url.path == "/api/biggest":
            return self.send_json({"files": biggest(job, hidden)})
        path = q.get("path") or job.path
        if url.path == "/api/node":
            node = find(job, path)
            if not node:
                return self.send_json({"error": "Not found"}, 404)
            return self.send_json(view(job, node, hidden, cloud))
        if url.path == "/api/reveal":
            path = os.path.abspath(path)
            if not (find(job, path) or find(job, os.path.dirname(path))) or not os.path.lexists(path):
                return self.send_json({"error": "It's no longer there."}, 404)
            try:
                reveal(path)
            except OSError:
                return self.send_json({"error": "Couldn't open the file manager."}, 500)
            return self.send_json({"ok": True})
        self.send_json({"error": "Not found"}, 404)


class Server(ThreadingHTTPServer):
    daemon_threads = True
    # On Windows address reuse would let two copies share a port instead of picking the next one
    allow_reuse_address = not WINDOWS

    def handle_error(self, request, client_address):
        pass  # a tab closed mid-reply


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1].isdigit() else PORT
    while True:
        try:
            server = Server(("127.0.0.1", port), Handler)
            break
        except OSError:
            port += 1
    url = f"http://127.0.0.1:{port}/"
    print(f"SpaceScan is running at {url}")
    print("Your browser should open. Close the browser tab to quit SpaceScan.")
    if "--no-browser" not in sys.argv:
        webbrowser.open(url)
    if "--no-exit" not in sys.argv:
        threading.Thread(target=watchdog, daemon=True).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
