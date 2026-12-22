# SpaceScan

Read-only disk usage viewer (SpaceSniffer-style treemap). Nothing is ever deleted or modified.

## Easiest way (Windows)

1. Open https://github.com/alext0525/random-/releases/tag/latest and download `SpaceScan.exe`.
2. Double-click it. No window appears; your browser opens with the app.
   (Windows may warn "protected your PC": click **More info** > **Run anyway**.)
3. Click a drive (or type a folder and press Enter). Click a block or list row to zoom in; use Back, Up or
   the path at the top to go back.
4. Close the browser tab to quit the app.

## Features

- Results update live while scanning; **Stop** keeps what was found so far.
- Finished scans are remembered while the app is open. **Rescan** gets fresh numbers.
- Colours show file types: video, pictures, documents, archives, audio, code, apps.
- **Biggest files** lists the 100 largest files in the scan.
- **Show in Explorer** opens the folder in Windows with the file selected.
- Hidden and system items are counted. If you untick them, the app says how much is left out.
- OneDrive "online-only" files use no disk space, so they are listed separately as "only in the cloud".
  Tick **Cloud-only files** to add them to the map, striped.
- Folders Windows won't let it read are skipped and counted (⚠).
- For a whole drive, "Not accounted for" is used space the scan couldn't see (protected system files,
  restore points and so on).

## Notes

- Sizes are file sizes, so compressed files and very small files can differ slightly from "size on disk".
- Files Windows lists under several names (hard links) are counted once in the Windows folder, for files
  of 16 KB and up. Elsewhere on a Windows drive they are counted each time, which is rare.
- Symlinks and junctions are not followed.
- Per folder, the 300 biggest files are shown; the rest are grouped.
- Only this computer can reach the app, and other websites are refused.

## Run from source

Needs Python 3.8+ (no packages): `python spacescan.py` (`--no-browser` skips opening the browser).
Tests: `python tests/test_spacescan.py`
