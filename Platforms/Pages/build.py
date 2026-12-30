"""Stage a GitHub Pages mirror with self-contained, verified downloads.

Use tree.py to publish directly to the official site. This command creates
an independent copy for offline QA or use on another static host.
"""
from argparse import ArgumentParser
import json
from pathlib import Path
from shutil import copyfile, copytree
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from release import (BASE, DEST, FILES, ROOT, DOCS, SUMS, SITE, PREFIX, WINDOWS, NATIVE_VERSION,
                     asset_url, digest, published_files, render_site, require)
from Pages import installer
from Apple import xcode


def build(dest, downloads):
    dest = dest.resolve()
    require(dest.is_relative_to(ROOT/'BuildLogs') and dest != ROOT/'BuildLogs',
            'Stage under a new directory in BuildLogs')
    require(not dest.exists(), 'Choose a new staging directory')
    files = {key: downloads/name for key, name in FILES.items()}
    original = (DOCS/'index.html').read_text('utf-8')
    require(render_site(files, original) == original, 'Run Platforms/release.py --write first')
    inventory = published_files()
    pack = installer.validate(json.loads((DOCS/WINDOWS/'manifest.json').read_bytes()), FILES['unreal'],
                              inventory[FILES['unreal']])
    for name, data in installer.resources(pack, NATIVE_VERSION).items():
        require((DOCS/WINDOWS/name).read_bytes() == data, 'Stale installer resource ' + name)
    copytree(DOCS, dest)
    apple = dest/xcode.PREFIX
    apple.mkdir(parents=True, exist_ok=False)
    for name, data in xcode.from_folder(downloads).items():
        (apple/name).write_bytes(data)
    out = dest/PREFIX
    out.mkdir(parents=True, exist_ok=True)
    require(digest(downloads/SUMS) == inventory[SUMS]['sha256'], 'Checksum list mismatch')
    copyfile(downloads/SUMS, out/SUMS)
    page = original.replace(asset_url(SUMS), './'+PREFIX+SUMS).replace(SITE+xcode.PREFIX, './'+xcode.PREFIX)
    for key, path in files.items():
        if key == 'unreal':
            for name, chunk in installer.chunks(path, pack):
                (dest/WINDOWS/name).write_bytes(chunk)
            page = page.replace(asset_url(path.name), './'+WINDOWS)
        else:
            copyfile(path, out/path.name)
            require(digest(out/path.name) == inventory[path.name]['sha256'], 'Copied asset mismatch '+path.name)
            extra = ' download' if key == 'trailer' else ''
            page = page.replace(f'href="{asset_url(path.name)}"', f'href="./{PREFIX+path.name}"'+extra)
    require(BASE not in page and SITE+PREFIX not in page, 'A release link is missing from the mirror')
    (dest/'index.html').write_text(page, 'utf-8', newline='\n')
    names = sorted(p for p in dest.rglob('*') if p.is_file())
    total = sum(p.stat().st_size for p in names)
    require(total < 1_000_000_000 and max(p.stat().st_size for p in names) < 100*1024*1024,
            'Site exceeds the static hosting limit')
    require((dest/'.nojekyll').is_file(), 'Missing .nojekyll marker')
    print(f'Static mirror ready. {len(names)} files, {total:,} bytes.')


if __name__ == '__main__':
    p = ArgumentParser(description=__doc__)
    p.add_argument('target', type=Path)
    p.add_argument('--downloads', default=DEST, type=Path)
    args = p.parse_args()
    build(args.target, args.downloads)
