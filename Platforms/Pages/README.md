# Publishing SUNSKIM

The public site serves five portable downloads and the SHA-256 list from GitHub Pages. The Windows Unreal ZIP and full-resolution gameplay video stay on the [2.0.0 release](https://github.com/nearbycoder/sunskim/releases/tag/v2.0.0). All six packages contain the full campaign. Downloads are outside the offline game cache.

## Official site

Put the five portable builds, unchanged Unreal ZIP and gameplay video in `Release/2.0.2/Downloads`. Run `python Platforms/release.py --write` from the root. Review the homepage, [file sizes and SHA-256 hashes](downloads.json), and the resulting `SHA256SUMS.txt`. Commit the source files including the updated inventory and site. Keep package binaries out of the main branch.

[tree.py](tree.py) combines the committed site with six checked files using a temporary Git index. It also preserves the previous 2.0.1 downloads under their original URLs using a pinned subtree from the published branch. Fetch `gh-pages` with full history so Git has those objects. The script prints a tree ID and leaves the checkout and branch refs alone. To publish a website-only change, fetch the current Pages branch and add `--reuse` to the tree command. It will recheck the remote files against the committed inventory.

~~~powershell
git fetch origin gh-pages
if ($LASTEXITCODE) { throw 'Fetch failed' }
$tree = python Platforms/Pages/tree.py
if ($LASTEXITCODE -or $tree -notmatch '^[a-f0-9]{40}$') { throw 'Could not stage site' }
$parent = git rev-parse origin/gh-pages
$commit = git commit-tree $tree -p $parent -m 'Update SUNSKIM site'
if ($LASTEXITCODE) { throw 'Could not create commit' }
git push origin "$($commit):refs/heads/gh-pages"
~~~

After propagation, run `python Platforms/Pages/verify_public.py BuildLogs/PublishedCheck` in a new folder under BuildLogs. It verifies downloads against the inventory, checks live links and compares site files and all URLs in the service worker. Run `python Platforms/release.py --downloads BuildLogs/PublishedCheck/downloads` for the archive and campaign audit.

## Self-contained mirror

An alternative for a static host without GitHub Releases is to serve all six packages and the trailer on the site. Each Git object stays under 100 MiB. The full mirror is about 572 MB.

### Stage the mirror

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
7z.exe t BuildLogs\StaticRelease\downloads\2.0.2\windows\Sunskim-2.0.0-Windows-UE5.9-x64.zip.001
~~~

### Publish the mirror

Deploy the **contents** of the staged directory to the static host. Include `.nojekyll`. On GitHub Pages, publish that tree as a child of the current `gh-pages` tip. Keep the binaries on the deployment branch. A plain copy of `docs` omits the downloadable files. Confirm that the browser game, service worker, all download parts and checksums are public before announcing the build.
