"""Validate local downloads and prepare the release page and SHA-256 file.

Use --write only after rebuilding all targets. Without it this is a read-only
audit. This command never contacts a service or accesses signing credentials.
"""
from argparse import ArgumentParser
from hashlib import sha256, file_digest
import json
from pathlib import Path, PurePosixPath
import plistlib
import re
import subprocess
import tarfile
import tempfile
import zipfile

from Desktop.build import prepare_entry
from Pages import installer
from prepare import contents, inputs, ROOT, DOCS


VERSION = '2.1.2'
NATIVE_VERSION = '2.1.0'
TRAILER_VERSION = '2.0.0'
RELEASE_KEYS = {'trailer'}
DEST = ROOT / 'Release' / VERSION / 'Downloads'
VERSIONS = {'unreal': NATIVE_VERSION, 'trailer': TRAILER_VERSION}
FILES = {key: f'Sunskim-{VERSIONS.get(key, VERSION)}-{suffix}' for key, suffix in {
    'unreal': 'Windows-UE5.9-x64.zip',
    'windows': 'Windows-x64.zip',
    'mac': 'macOS-universal.zip',
    'linux': 'Linux-x86_64.tar.gz',
    'android': 'Android.apk',
    'ios': 'iOS-unsigned.ipa',
    'trailer': 'Gameplay.mp4',
}.items()}
SUMS = 'SHA256SUMS.txt'
BASE = f'https://github.com/nearbycoder/sunskim/releases/download/v{TRAILER_VERSION}/'
SITE = 'https://nearbycoder.github.io/sunskim/'
PREFIX = f'downloads/{VERSION}/'
INVENTORY = ROOT/'Platforms/Pages/downloads.json'
RELEASE_FILES = {FILES[k] for k in RELEASE_KEYS}
WINDOWS = f'downloads/{NATIVE_VERSION}/windows/'
PAGE_FILES = (set(FILES.values()) - RELEASE_FILES - {FILES['unreal']}) | {SUMS}


def asset_url(name):
    if name == FILES['unreal']:
        return SITE + WINDOWS
    require(name in PAGE_FILES or name in RELEASE_FILES, 'Unknown download')
    return (BASE if name in RELEASE_FILES else SITE+PREFIX) + name


def published_files():
    """Read the committed byte counts and checksums, independent of a remote response."""
    data = json.loads(INVENTORY.read_bytes())
    require(set(data) == set(FILES.values()) | {SUMS}, 'Unexpected inventory')
    for name, item in data.items():
        limit = 100 if name in PAGE_FILES else 512
        require(0 < item['bytes'] < limit*1024*1024 and re.fullmatch('[a-f0-9]{64}', item['sha256']),
                'Invalid download description '+name)
    sums = ''.join(data[n]['sha256']+'  '+n+'\n' for n in sorted(FILES.values())).encode('ascii')
    require(data[SUMS] == {'bytes': len(sums), 'sha256': sha256(sums).hexdigest()}, 'Checksum file mismatch')
    return data


MOBILE_ROOTS = {
    'mac': 'SUNSKIM.app/Contents/Resources/Site/',
    'ios': 'Payload/SUNSKIM.app/Site/',
    'android': 'assets/www/',
}


def require(test, message):
    if not test:
        raise ValueError(message)


def digest(path):
    with path.open('rb') as stream:
        return file_digest(stream, 'sha256').hexdigest()


def safe_name(name):
    path = PurePosixPath(name)
    forbidden = {'.git', '__pycache__', 'Saved', 'Intermediate', 'Signing'}
    return (not path.is_absolute() and '..' not in path.parts and ':' not in name
            and '\\' not in name and not forbidden.intersection(path.parts)
            and path.suffix.lower() not in {'.log', '.pdb', '.jks', '.p12', '.pem', '.key', '.keystore',
                                            '.sun', '.sunskim', '.mobileprovision', '.pyc'})


def check_names(names):
    seen = set()
    for name in names:
        require(safe_name(name), f'Unexpected path in archive: {name}')
        require(name.casefold() not in seen, f'Ambiguous archive member: {name}')
        seen.add(name.casefold())


def portable_inputs():
    files = {key: contents(key) for key in sorted(inputs())}
    body = files['play/game.js']
    for marker in (b'__testedShift', b'SUNTEST ', b'SUNSKIM_PLAYTEST'):
        require(marker not in body, 'Development hooks in the release game')
    desktop = b''.join(prepare_entry(data) if k == 'play/index.html' else data
                       for k, data in files.items())
    print(f'Campaign files {len(files)}, desktop payload SHA-256 {sha256(desktop).hexdigest()}')
    return files, desktop


def check_launcher(key, program, desktop):
    require(program.startswith(b'MZ' if key == 'windows' else b'\x7fELF'), 'Wrong desktop launcher')
    require(program.count(desktop) == 1, f'{key} payload does not match docs')
    for marker in (b'SUNTEST ', b'__testedShift', b'SUNSKIM_PLAYTEST'):
        require(marker not in program and marker.decode().encode('utf-16-le') not in program,
                f'{key} unexpectedly contains a test launcher')


def check_portable(key, path, files, desktop):
    if key == 'linux':
        with tarfile.open(path, 'r:gz') as package:
            check_names(package.getnames())
            require(all(item.isfile() for item in package), 'Unexpected Linux archive member type')
            launcher = package.getmember(path.name.removesuffix('.tar.gz') + '/Sunskim')
            require(launcher.mode & 0o111, 'Missing Linux execute permission')
            with package.extractfile(launcher) as binary:
                check_launcher(key, binary.read(), desktop)
        return
    with zipfile.ZipFile(path) as package:
        check_names(package.namelist())
        require(package.testzip() is None, f'Corrupt archive {path.name}')
        if key == 'windows':
            check_launcher(key, package.read(path.stem+'/Sunskim.exe'), desktop)
            return
        base = MOBILE_ROOTS[key]
        keys = {k.removeprefix(base) for k in package.namelist() if k.startswith(base)}
        require(keys == files.keys(), f'{key} campaign manifest mismatch')
        for k, expected in files.items():
            require(package.read(base+k) == expected, f'{key} changed asset {k}')
        if key == 'android':
            require(package.read('classes.dex').startswith(b'dex\n') and
                    package.getinfo('AndroidManifest.xml').file_size, 'Missing Android executable')
            require(package.read('res/raw/shell.js') == (ROOT/'Platforms/Android/res/raw/shell.js').read_bytes(),
                    'Android input adapter differs from source')
        else:
            app = 'Payload/SUNSKIM.app/' if key == 'ios' else 'SUNSKIM.app/Contents/'
            require(package.read(base.removesuffix('Site/')+'Controller.js') ==
                    (ROOT/'Platforms/Apple/Controller.js').read_bytes(), f'{key} input adapter differs from source')
            info = plistlib.loads(package.read(app+'Info.plist'))
            require(info['CFBundleShortVersionString'] == VERSION, f'Wrong {key} version')
            require((app+'_CodeSignature/CodeResources' in package.namelist()) == (key == 'mac'),
                    f'Unexpected signing layout for {key}')


def check_unreal(path, unrealpak):
    media = ROOT / 'Sunskim/Content/MediaData'
    bundle = 'Windows/Sunskim/Content/Paks/Sunskim-Windows.pak'
    required = ['Windows/Sunskim.exe', 'Windows/START HERE.txt', 'Windows/NOTICES.txt',
                'Windows/Barlow-OFL.txt', 'Windows/Bloodshot-MIT.txt',
                'Windows/Sunskim/Binaries/Win64/Sunskim-Win64-Shipping.exe',
                'Windows/Sunskim/Content/Paks/Sunskim-Windows.ucas',
                'Windows/Sunskim/Content/Paks/Sunskim-Windows.utoc']
    with zipfile.ZipFile(path) as package:
        names = package.namelist()
        check_names(names)
        require(all(name.startswith('Windows/') for name in names), 'Incorrect root of Unreal archive')
        require(package.testzip() is None, 'Unreal ZIP failed CRC validation')
        for name in required:
            require(package.getinfo(name).file_size, f'Missing {name}')
        require(package.read('Windows/START HERE.txt') == (ROOT/'Play guide.txt').read_bytes(),
                'Unreal ZIP contains an old guide')
        expected = {p.relative_to(media).as_posix() for p in media.rglob('*') if p.is_file()}
        # The UE build stages MediaData as UFS inside the PAK. Read it
        # from this exact archive, independent of the loose files on disk.
        require(unrealpak.is_file(), 'Point --unrealpak at the UE 5.9 UnrealPak executable.')
        with tempfile.TemporaryDirectory(prefix='sunskim-media-', dir=ROOT/'BuildLogs') as temp:
            pak = Path(temp)/'Sunskim-Windows.pak'
            pak.write_bytes(package.read(bundle))
            out = Path(temp)/'out'
            result = subprocess.run([str(unrealpak), str(pak), '-Extract', str(out),
                                     '-Filter=*MediaData/*', '-unattended', '-NoSplash'],
                                    capture_output=True, timeout=120)
            require(result.returncode == 0, 'UnrealPak extraction failed')
            extracted = out/'Sunskim/Content/MediaData'
            packaged = {p.relative_to(extracted).as_posix() for p in extracted.rglob('*') if p.is_file()}
            require(packaged == expected, 'MediaData names differ from the source tree')
            for name in expected:
                require(digest(extracted/name) == digest(media/name), 'Changed media '+name)
        print(f'Windows Unreal: CRC passed, {len(expected)} media files match')


def check_movie(path, width):
    probe = subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', str(path)])
    streams = json.loads(probe)['streams']
    video, = [s for s in streams if s['codec_type'] == 'video']
    audio, = [s for s in streams if s['codec_type'] == 'audio']
    require(video['codec_name'] == 'h264' and video['width'] == width and video['height'] == width*9//16
            and video['r_frame_rate'] == '60/1' and int(video['nb_frames']) == 2400
            and video['pix_fmt'] == 'yuv420p', f'Unexpected video track in {path.name}')
    require(audio['codec_name'] == 'aac' and audio['channels'] == 2 and audio['sample_rate'] == '48000'
            and abs(float(audio['duration'])-40) < .025, f'Unexpected audio track in {path.name}')
    with path.open('rb') as file:
        header = file.read(256*1024)
    require(0 < header.find(b'moov') < header.find(b'mdat'), f'Missing fast start in {path.name}')


def emit(path, data, write):
    if not path.exists() or path.read_bytes() != data:
        require(write, f'Outdated file {path.name}. Run release.py --write after verifying the packages.')
        path.write_bytes(data)
        print('Wrote', path.name)


def render_site(paths, page):
    for key, path in paths.items():
        address = asset_url(path.name)
        require(page.count(f'href="{address}"') == 1, f'Missing or duplicate download {path.name}')
        if key == 'trailer':
            continue
        require(f'data-build="{key}" href="{address}"' in page, f'Mislabelled {key} download')
        size = f'{path.stat().st_size/1000000:.1f} MB'
        tag = f'<small data-size="{key}">'
        page, count = re.subn(re.escape(tag) + '[^<]*</small>', tag+size+'</small>', page)
        require(count == 1, f'Size field missing for {key}')
    require(f'href="{asset_url(SUMS)}"' in page, 'Missing checksum link')
    versions = {'data-version': VERSION,
                'data-editions': f'Browser &amp; portable {VERSION} · Unreal {NATIVE_VERSION}'}
    for attr, label in versions.items():
        tag = '<span '+attr+'>'
        page, count = re.subn(re.escape(tag)+r'[^<]*</span>',tag+label+'</span>',page)
        require(count == 1, 'Missing or duplicate release version')
    require(page.count('id="transfer"') == 1 and installer.dialog(NATIVE_VERSION, './'+WINDOWS+'#files') in page,
            'Missing or stale Windows download dialog')
    for filename in ('download.js', 'transfer.css'):
        require(page.count('./'+WINDOWS+filename+'"') == 1, 'Missing download resource '+filename)
    require('v1.0.0/' not in page, 'An old download is still linked on the homepage')
    return page


def audit(folder, unrealpak, write=False):
    paths = {k: folder/v for k, v in FILES.items()}
    require({p.name for p in folder.iterdir()} - {SUMS} == set(FILES.values()),
            'Expected exactly six packages and the full gameplay video')
    require(not any(p.is_symlink() or not p.is_file() for p in paths.values()), 'Invalid download file')
    require(json.loads((ROOT/'Web/package.json').read_bytes())['version'] == VERSION, 'Wrong web version')
    require(f'ProjectVersion={NATIVE_VERSION}' in (ROOT/'Sunskim/Config/DefaultGame.ini').read_text().splitlines(),
            'Wrong Unreal version')
    files, desktop = portable_inputs()
    for key, path in paths.items():
        if key == 'unreal':
            check_unreal(path, unrealpak)
        elif key == 'trailer':
            check_movie(path, 1920)
            check_movie(DOCS/'assets/sunskim-trailer.mp4', 1280)
        else:
            check_portable(key, path, files, desktop)
        print(f'PASS {path.name} ({path.stat().st_size:,} bytes)')
    records = {p.name: {'bytes': p.stat().st_size, 'sha256': digest(p)} for p in paths.values()}
    sums = ''.join(records[n]['sha256']+'  '+n+'\n' for n in sorted(records)).encode('ascii')
    records[SUMS] = {'bytes': len(sums), 'sha256': sha256(sums).hexdigest()}
    index = DOCS/'index.html'
    body = render_site(paths, index.read_text(encoding='utf-8'))
    guide = DOCS/'guide/index.html'
    guide_body, count = re.subn(r'(<span data-version>)\d+(?:\.\d+){1,2}</span>',
                                r'\g<1>'+VERSION+'</span>',guide.read_text(encoding='utf-8'))
    require(count == 1, 'Missing or duplicate field guide version')
    pack = installer.describe(paths['unreal'], records[FILES['unreal']]['sha256'])
    windows = DOCS/WINDOWS
    if write:
        windows.mkdir(parents=True, exist_ok=True)
    resources = installer.resources(pack, NATIVE_VERSION)
    for name, data in resources.items():
        emit(windows/name, data, write)
    require({p.name for p in windows.iterdir()} == resources.keys(), 'Unexpected Windows resources')
    emit(folder/SUMS, sums, write)
    emit(INVENTORY, (json.dumps(records, sort_keys=True, indent=2)+'\n').encode('ascii'), write)
    published_files()
    emit(index, body.encode('utf-8'), write)
    emit(guide, guide_body.encode('utf-8'), write)
    print('PASS download sizes, links and SHA-256 manifest')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--write', action='store_true', help='Update homepage sizes and versions, the inventory and SHA256SUMS.txt')
    parser.add_argument('--downloads', default=DEST, type=Path)
    parser.add_argument('--unrealpak', type=Path,
                        default=Path('D:/Epic Games/UE_5.9/Engine/Binaries/Win64/UnrealPak.exe'))
    args = parser.parse_args()
    audit(args.downloads.resolve(strict=True), args.unrealpak.resolve(), args.write)
