# Static download mirror

A release can use GitHub Releases for downloads or serve the packages alongside the game on a static host. The latter works with GitHub Pages' 100 MiB Git file limit. The full site, including the desktop downloads and both videos, is about 572 MB. The offline game cache still contains only the playable campaign.

## Stage the site

Build and verify all packages and the trailer before staging a new directory. Use the paths from the [build guide](../../README.md). The following commands run at the project root.

~~~powershell
python Platforms/release.py --write
python Platforms/Pages/build.py BuildLogs/StaticRelease
python Platforms/Pages/test.py C:\path\to\chrome-headless-shell.exe BuildLogs/StaticRelease
~~~

The staging script copies the website. It replaces release links on the copy and adds versioned downloads. The SHA-256 manifest covers the same six packages and full-resolution trailer as the direct release. The original site and downloads remain unchanged.

The Windows Unreal ZIP exceeds the individual object limit. The script splits it without recompression into 48 MiB parts, writes per-part checksums and generates a manual page with links to each file. The site's download button writes to a browser-provided file stream when available. Otherwise it assembles a single ZIP Blob. A part must pass length and SHA-256 validation before the browser appends it. A failed or cancelled transfer aborts the temporary stream. If scripting is disabled, the manual page explains how to save the parts in one folder and extract the first one with 7-Zip.

The isolated test checks the progress UI, a cancelled download, a corrupted second part, a transient error on the third part, the file stream and the Blob. It compares both complete outputs with the original ZIP digest. File picker tests use a test double. The underlying archive can also be verified directly.

~~~powershell
7z.exe t BuildLogs\StaticRelease\downloads\2.0.0\windows\Sunskim-2.0.0-Windows-UE5.9-x64.zip.001
~~~

## Publish

Deploy the **contents** of the staged directory to the static host. Include `.nojekyll`. On GitHub Pages, publish that tree as a child of the current `gh-pages` tip. Keep the binaries on the deployment branch. A plain copy of the repository's `docs` directory points at GitHub Releases and does not contain the mirror. Confirm that the browser game, service worker, all download parts and checksums are public before announcing the build.
