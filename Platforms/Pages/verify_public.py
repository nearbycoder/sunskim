"""Check the anonymous GitHub Pages site and the matching GitHub Release.

After publishing, check both downloads and the site, or select one with --only.
All files go into an empty directory under BuildLogs. No account or token
is needed. A complete check transfers about 610 MB. The separate --only archive
check needs the gh-pages Git history and transfers about 430 MB.
"""
from argparse import ArgumentParser
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
import sys
from tempfile import NamedTemporaryFile, TemporaryDirectory
from urllib.error import HTTPError
from urllib.parse import urljoin, urlsplit, quote
from urllib.request import Request, urlopen

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from Pages import installer
from Apple import xcode
from release import (DOCS, FILES, ROOT, SUMS, SITE, TRAILER_VERSION, WINDOWS, PAGE_FILES, RELEASE_FILES,
                     asset_url, digest, published_files, require)

API = 'https://api.github.com/repos/nearbycoder/sunskim'
HEADERS = {'User-Agent': 'SUNSKIM-public-release-test', 'Accept-Encoding': 'identity'}
TYPES = {'.js': {'text/javascript', 'application/javascript'}, '.css': {'text/css'},
         '.html': {'text/html'}, '.mp4': {'video/mp4'}, '.mp3': {'audio/mpeg', 'audio/mp3'}}


def fetch(url, target, size, expected, *, site=False):
    """Do not retain incorrect responses or record expiring download URLs."""
    target.parent.mkdir(parents=True, exist_ok=True)
    require(not target.exists(), 'Use a clean download folder')
    result = sha256()
    count = 0
    tmp = None
    try:
        with urlopen(Request(url, headers=HEADERS), timeout=90) as response:
            origin = urlsplit(response.url)
            require(response.status == 200 and origin.scheme == 'https', 'Expected HTTPS 200 for '+url)
            if site:
                require(response.url == url, 'Unexpected site redirect '+url)
                kind = response.headers.get_content_type()
                allowed = TYPES.get(target.suffix)
                require(not allowed or kind in allowed, 'Unexpected MIME type '+kind+' for '+url)
            else:
                require(origin.hostname in ('github.com', 'release-assets.githubusercontent.com',
                                            'objects.githubusercontent.com'), 'Unexpected asset host')
            with NamedTemporaryFile(dir=target.parent, delete=False) as output:
                tmp = Path(output.name)
                while block := response.read(1024*1024):
                    count += len(block)
                    require(count <= size, 'Too many bytes for '+url)
                    output.write(block)
                    result.update(block)
        require(count == size and result.hexdigest() == expected, 'Size or SHA-256 mismatch for '+url)
        tmp.rename(target)
        return count
    finally:
        if tmp:
            tmp.unlink(missing_ok=True)


def api(path):
    with urlopen(Request(API+path, headers=HEADERS), timeout=35) as response:
        require(response.status == 200 and response.url == API+path, 'Unexpected API response')
        return json.load(response)


def windows_zip(folder, expected):
    """Check all published parts and reconstruct the exact archive for release.py."""
    name = FILES['unreal']
    source = DOCS/WINDOWS/'manifest.json'
    root = asset_url(name)
    dest = folder/name
    require(not dest.exists(), 'Output ZIP already exists')
    with TemporaryDirectory(dir=folder) as work:
        temp = Path(work)
        fetch(root+'manifest.json', temp/'manifest.json', source.stat().st_size, digest(source), site=True)
        pack = installer.validate(json.loads((temp/'manifest.json').read_bytes()), name, expected)
        with (temp/name).open('wb') as out:
            for part in pack['parts']:
                path = temp/part['name']
                fetch(root+part['name'], path, part['size'], part['sha256'], site=True)
                with path.open('rb') as stream:
                    while block := stream.read(1024*1024):
                        out.write(block)
                path.unlink()
        require((temp/name).stat().st_size == pack['size'] and digest(temp/name) == pack['sha256'],
                'Reassembled Windows ZIP differs from source')
        (temp/name).rename(dest)
        print('PASS', len(pack['parts']), 'verified Windows ZIP parts', flush=True)
        return pack['size']


def downloads(folder):
    repo = api('')
    require(repo['visibility'] == 'public' and not repo['private'] and repo['has_pages'], 'Repository visibility')
    expected = published_files()
    release = api('/releases/tags/v'+TRAILER_VERSION)
    require(release['tag_name'] == 'v'+TRAILER_VERSION and not release['draft'] and not release['prerelease'],
            'Missing public gameplay trailer release')
    assets = {a['name']: a for a in release['assets']}
    print('Public release', release['html_url'], flush=True)
    for name in RELEASE_FILES:
        info = assets[name]
        require(info['browser_download_url'] == asset_url(name) and info['state'] == 'uploaded', 'Missing '+name)
        require(info['digest'] == 'sha256:'+expected[name]['sha256'] and info['size'] == expected[name]['bytes'],
                'Released file differs from inventory '+name)

    def download(name):
        info = expected[name]
        if name == FILES['unreal']:
            count = windows_zip(folder, info)
        else:
            count = fetch(asset_url(name), folder/name, info['bytes'], info['sha256'], site=name in PAGE_FILES)
        print('PASS', name, count, 'bytes', info['sha256'], flush=True)
        return count

    total = download(SUMS)
    checksums = ''.join(expected[n]['sha256']+'  '+n+'\n' for n in sorted(FILES.values()))
    require((folder/SUMS).read_bytes() == checksums.encode('ascii'), 'Published checksums differ from source')
    with ThreadPoolExecutor(max_workers=3) as pool:
        total += sum(pool.map(download, sorted(FILES.values())))
    print('PASS', len(expected), 'public downloads,', total, 'bytes, all SHA-256 checks passed')
    # Recreate the project from the two downloaded bundles and compare its
    # actual public bytes separately from the signed and unsigned apps.
    for name, data in xcode.from_folder(folder).items():
        path = xcode.PREFIX+name
        fetch(SITE+path, folder.parent/path, len(data), sha256(data).hexdigest(), site=True)
        print('PASS', name, len(data), 'bytes')


def archive(folder):
    """Compare historical URLs with the exact checksum files pinned by tree.py."""
    from Pages.tree import ARCHIVE, PORTABLE_ARCHIVE, PROJECT_ARCHIVE

    def git(*args):
        return subprocess.check_output(['git', *args], cwd=ROOT)

    items = []
    for prefix, tree in {**ARCHIVE, **PORTABLE_ARCHIVE}.items():
        raw = git('show', tree+':'+SUMS)
        checksums = {name: value for value, name in
                     (line.split('  ', 1) for line in raw.decode('ascii').splitlines())}
        checksums[SUMS] = sha256(raw).hexdigest()
        names = set()
        for entry in git('ls-tree', '-l', tree).decode('utf-8').splitlines():
            meta, name = entry.split('\t', 1)
            mode, kind, _, size = meta.split()
            if kind == 'tree' and name == 'windows' and prefix in PORTABLE_ARCHIVE:
                continue
            require(mode == '100644' and kind == 'blob' and name in checksums
                    and re.fullmatch(r'[a-zA-Z0-9._-]+', name), 'Unexpected archive entry '+name)
            names.add(name)
            items.append((prefix+name, int(size), checksums[name]))
        require(len(names) == 6 and SUMS in names, 'Expected five archived apps and checksums')

    for prefix, tree in PROJECT_ARCHIVE.items():
        version = prefix.split('/')[1]
        name = f'Sunskim-{version}-Xcode.zip'
        names = {name, name+'.sha256'}
        require(set(git('ls-tree','--name-only',tree).decode().splitlines()) == names, 'Unexpected Xcode files')
        raw = git('show', tree+':'+name+'.sha256')
        checksum = raw.decode('ascii').split('  ',1)[0]
        require(raw == (checksum+'  '+name+'\n').encode('ascii') and re.fullmatch(r'[a-f0-9]{64}', checksum),
                'Bad archived Xcode checksum')
        items.append((prefix+name+'.sha256', len(raw), sha256(raw).hexdigest()))
        items.append((prefix+name, int(git('cat-file','-s',tree+':'+name)), checksum))

    def download(item):
        path, size, expected = item
        return fetch(SITE+path, folder/path, size, expected, site=True)

    with ThreadPoolExecutor(max_workers=3) as pool:
        total = sum(pool.map(download, items))
    print('PASS', len(items), 'historical URLs,', total, 'bytes, all SHA-256 checks passed')


def versioned_assets(folder):
    """Follow the cache keys deployed by the HTML, controller check, garage and save reader."""
    yield 'guide/index.html','grade=46'
    yield 'guide/index.html','grade=0'
    for entry,files in [('index.html',['site.css','equipment.js','site.js']),
                        ('site.js',['showroom.js','controller.js']),
                        ('guide/index.html',['guide.css','guide.js']),
                        ('guide/guide.js',['reader.js']),
                        ('play/index.html',['game.css','game.js'])]:
        source = (folder/entry).read_text('utf-8')
        for file in files:
            match = re.findall(r"""['"]\./"""+re.escape(file)+r"""\?(v=[\w.-]+)['"]""",source)
            require(len(match)==1,'Missing or ambiguous versioned asset '+file)
            yield (Path(entry).parent/file).as_posix(),match[0]


def website(folder):
    def copy(file):
        path = file.relative_to(DOCS).as_posix()
        url = SITE+quote(path.removesuffix('index.html'))
        return fetch(url, folder/path, file.stat().st_size, digest(file), site=True)

    indexes = [DOCS/'index.html', DOCS/'play/index.html', DOCS/'guide/index.html']
    total = sum(copy(p) for p in indexes)
    others = sorted(p for p in DOCS.rglob('*') if p.is_file() and p.name != '.nojekyll' and p not in indexes)
    with ThreadPoolExecutor(max_workers=6) as pool:
        total += sum(pool.map(copy, others))
    print('PASS', len(indexes)+len(others), 'Pages files,', total, 'bytes, identical to docs')
    page = (folder/'index.html').read_text('utf-8')
    for name in list(FILES.values())+[SUMS]:
        require('href="'+asset_url(name)+'"' in page, 'Missing public link for '+name)
    require('href="./play/"' in page and 'id="download"' in page, 'Missing player links')
    for name, count in [(xcode.NAME, 2), (xcode.CHECKSUM, 1)]:
        require(page.count('href="'+SITE+xcode.PREFIX+name+'"')==count, 'Missing Xcode link '+name)
    # This image encodes the public /play/ URL. Verify the rendered QR again
    # before changing its digest or moving the game to another domain.
    require('id="install"' in page and 'href="#install"' in page
            and 'src="./assets/play-on-phone.png"' in page and 'href="./play/" class="open-phone"' in page
            and digest(folder/'assets/play-on-phone.png') ==
            'eadf9265d45d839a8a74122166efc6d1f76e88c619b6143a3680b3689f485d7f',
            'Missing phone instructions or unverified QR code')
    require('id="pad-open"' in page and 'id="controller"' in page
            and 'aria-controls="controller"' in page, 'Missing controller check')
    require(f'src="./{WINDOWS}download.js"' in page and f'href="./{WINDOWS}#files"' in page
            and 'id="transfer"' in page, 'Missing Windows installer UI')
    guide = (folder/'guide/index.html').read_text('utf-8')
    require('href="./guide/"' in page and 'href="./guide/?grade=46"' in page and 'id="file"' in guide,
            'Missing field guide or save selector')
    require('href="./guide/?grade=0#plan"' in page and 'id="plan"' in guide and 'id="plan-file"' in guide,
            'Missing shift planner or save picker')
    # Check the URLs that visitors actually follow, including cache keys.
    for item, query in versioned_assets(folder):
        url = SITE+item.removesuffix('index.html')+'?'+query
        expected = (folder/item).read_bytes()
        with urlopen(Request(url, headers=HEADERS), timeout=65) as r:
            require(r.status == 200 and r.url == url and r.read(len(expected)+1) == expected,
                    'Wrong versioned resource '+item)
    print('PASS phone setup, controller check, garage link and versioned field guide and game resources')
    worker = (folder/'play/sw.js').read_text('utf-8')
    entries, _ = json.JSONDecoder().raw_decode(worker.split('const FILES=', 1)[1])
    require(len(entries) == len({n for n, _ in entries}) > 0, 'Bad service worker inventory')

    def install(entry):
        key, expected = entry
        url = urljoin(SITE+'play/', key)
        require(url.startswith(SITE), 'Unexpected origin')
        path = (folder/'play'/key).resolve(strict=True)
        require(path.is_relative_to(folder) and digest(path) == expected, 'Manifest mismatch '+key)
        # The service worker uses this exact URL and rejects redirects.
        with urlopen(Request(url+'?v='+expected[:16], headers=HEADERS), timeout=65) as r:
            require(r.status == 200 and r.url == url+'?v='+expected[:16], 'Redirect installing '+key)
            require(sha256(r.read(path.stat().st_size+1)).hexdigest() == expected, 'Cache mismatch '+key)
        return path.stat().st_size

    with ThreadPoolExecutor(max_workers=4) as pool:
        size = sum(pool.map(install, entries))
    print('PASS', len(entries), 'offline installer URLs,', size, 'bytes, all SHA-256 checks passed')


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path, help='An output directory under BuildLogs')
    parser.add_argument('--only', choices=('site', 'downloads', 'archive'))
    args = parser.parse_args()
    dest = args.directory.resolve()
    require(dest.is_relative_to(ROOT/'BuildLogs') and dest != ROOT/'BuildLogs', 'Use a folder under BuildLogs')
    operations = [('archive', archive)] if args.only == 'archive' else [('downloads', downloads), ('site', website)]
    for key, operation in operations:
        if args.only and args.only != key:
            continue
        folder = dest/key
        folder.mkdir(parents=True, exist_ok=False)
        operation(folder)


if __name__ == '__main__':
    try:
        main()
    except HTTPError as err:
        raise SystemExit(f'HTTP {err.code} for {urlsplit(err.url).hostname}. Check public availability.')
