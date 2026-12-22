"""Scan a real drive and compare the total with what the system reports as used."""
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import spacescan as sc

job = sc.Job(sys.argv[1])
start = time.time()
sc.run_job(job)
used = sc.disk_usage(job.path)["used"]
gb = 1024 ** 3
print(f"{job.files:,} files in {time.time() - start:.0f} s, error: {job.error}")
print(f"counted {job.root.l / gb:.1f} GB of {used / gb:.1f} GB used ({job.root.l / used:.1%})")
print(f"hidden {job.root.hl / gb:.1f} GB, repeated hard links skipped {job.linked / gb:.1f} GB, "
      f"unreadable folders {job.denied}")
for k in sc.view(job, job.root, True, False)["children"][:12]:
    print(f"  {k['size'] / gb:8.2f} GB  {k['name']}")

# Same folder again, now that Windows has it in memory: more readers must not make this slower
again = os.environ.get("SystemRoot", "/usr/lib")
for sc.READERS in (1, 4, 8):
    repeat = sc.Job(again)
    start = time.time()
    sc.run_job(repeat)
    print(f"cached: {repeat.files:,} files in {time.time() - start:.1f} s with {sc.READERS} readers")
sys.exit(bool(job.error))
