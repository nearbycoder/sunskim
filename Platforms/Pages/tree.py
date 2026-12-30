"""Create the Pages Git tree from HEAD:docs plus verified downloads and prior versions.

Only writes local Git objects. Does not update refs, the checkout, or the user's
index. Use --reuse to keep the current portable packages when updating the site.
"""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
import json
import os
import subprocess
import sys
import tempfile

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from release import (DEST, FILES, INVENTORY, PAGE_FILES, PREFIX, ROOT, SITE, NATIVE_VERSION, WINDOWS,
                     asset_url, published_files, require)
from Pages import installer
from Apple import xcode


# Pin published subtrees so existing download links keep working.
ARCHIVE = {'downloads/2.0.1/': 'f052fb506a5beb28637203cf50272ebbaf95136b',
           'downloads/2.0.2/': 'd6bfe34fb5f21e58e34c1be423d5165c7f099836',
           'downloads/2.1.1/': '4eb92616298a7a0d213ad71722f77786258c5009',
           'downloads/2.1.2/': 'f6f14d11ada595d0550d63029b6a1d7a566e5d9a'}
PROJECT_ARCHIVE = {'apple/2.1.2/': 'b33ad0a21dcc385a85c479214b066ebd73e68fe0'}
# These versions share the current Unreal installer. Restore only their
# portable packages and checksum list, leaving windows/ to the audit below.
PORTABLE_ARCHIVE = {'downloads/2.1.0/': 'ec6c12b3d14934b31c7ba4f3c2e52db115d0c2eb'}


def tree(downloads, reuse=False):
    env = os.environ.copy()

    def git(*args, data=None):
        return subprocess.run(['git', *args], cwd=ROOT, input=data, stdout=subprocess.PIPE,
                              check=True, env=env).stdout

    inventory = published_files()
    require(git('show', 'HEAD:'+INVENTORY.relative_to(ROOT).as_posix()) == INVENTORY.read_bytes(),
            'Commit the verified inventory before publishing')
    home = git('show', 'HEAD:docs/index.html').decode('utf-8')
    native = FILES['unreal']
    pack = installer.validate(json.loads(git('show', 'HEAD:docs/'+WINDOWS+'manifest.json')), native, inventory[native])
    resources = installer.resources(pack, NATIVE_VERSION)
    files = git('ls-tree', '-r', '--name-only', 'HEAD:docs', 'downloads').decode().splitlines()
    require(set(files) == {WINDOWS+k for k in resources}, 'Only the installer resources belong in docs/downloads')
    for name, data in resources.items():
        require(git('show', 'HEAD:docs/'+WINDOWS+name) == data, 'Outdated installer resource '+name)
    for name in inventory:
        require(home.count('href="'+asset_url(name)+'"') == 1, 'Check the homepage link for '+name)
    with tempfile.TemporaryDirectory(prefix='sunskim-pages-') as temp:
        env['GIT_INDEX_FILE'] = str(Path(temp)/'index')
        git('read-tree', 'HEAD:docs')
        allowed = set()

        def add(dest, data):
            require(len(data) < 100*1024*1024, 'Oversized download')
            allowed.add(dest)
            blob = git('hash-object', '-w', '--stdin', data=data).decode('ascii').strip()
            git('update-index', '--add', '--cacheinfo', '100644,'+blob+','+dest)

        for prefix, subtree in {**ARCHIVE, **PROJECT_ARCHIVE}.items():
            git('read-tree', '--prefix='+prefix, subtree)
            allowed.update(prefix+n for n in git('ls-tree','-r','--name-only',subtree).decode().splitlines())
        for prefix, subtree in PORTABLE_ARCHIVE.items():
            require(prefix != PREFIX and WINDOWS == prefix+'windows/', 'Check archived installer path')
            entries = git('ls-tree', subtree).decode().splitlines()
            count = 0
            for entry in entries:
                meta, name = entry.split('\t')
                mode, kind, oid = meta.split()
                if kind == 'tree' and name == 'windows':
                    continue
                require(mode == '100644' and kind == 'blob', 'Unexpected archive entry '+name)
                git('update-index', '--add', '--cacheinfo', mode+','+oid+','+prefix+name)
                allowed.add(prefix+name)
                count += 1
            require(count == 6, 'Missing archived package or checksum')
        apple = {}
        for name in sorted(PAGE_FILES):
            dest = PREFIX + name
            item = inventory[name]
            if reuse:
                data = git('show', 'origin/gh-pages:'+dest)
            else:
                path = downloads/name
                require(path.is_file() and not path.is_symlink() and path.stat().st_size == item['bytes'],
                        'Unexpected package file '+name)
                data = path.read_bytes()
            require(len(data) == item['bytes'] and sha256(data).hexdigest() == item['sha256'],
                    'Content differs from the committed release inventory for '+name)
            add(dest, data)
            if name in (FILES['ios'], FILES['mac']):
                apple[name] = data
        for name in (*xcode.SOURCES, 'xcode.py', 'toolchain.py'):
            path = ROOT/'Platforms/Apple'/name
            require(git('show', 'HEAD:Platforms/Apple/'+name) == path.read_bytes(),
                    'Commit the Apple project input '+name)
        for name, data in xcode.files(apple, inventory).items():
            path = xcode.PREFIX+name
            require('href="'+SITE+path+'"' in home, 'Missing Xcode download link '+name)
            add(path, data)
        if reuse:
            total = sha256()
            for part in pack['parts']:
                path = WINDOWS+part['name']
                block = git('show', 'origin/gh-pages:'+path)
                require(len(block) == part['size'] and sha256(block).hexdigest() == part['sha256'],
                        'Changed Windows ZIP part '+path)
                total.update(block)
                add(path, block)
            require(total.hexdigest() == pack['sha256'], 'Invalid Windows download')
        else:
            require((downloads/native).is_file() and not (downloads/native).is_symlink(), 'Missing Windows ZIP')
            for name, block in installer.chunks(downloads/native, pack):
                add(WINDOWS+name, block)
        result = git('write-tree').decode('ascii').strip()
        sizes = git('ls-tree', '-r', '-l', result).splitlines()
        require(sum(int(row.split()[3]) for row in sizes) < 1_000_000_000, 'Published tree too large')
    changed = git('diff-tree', '--no-renames', '-r', '--name-only', '-z', 'HEAD:docs', result)
    require(set(changed.decode('utf-8').rstrip('\0').split('\0')) == allowed,
            'Unexpected files in deployment')
    return result


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument('--downloads', default=DEST, type=Path)
    group.add_argument('--reuse', action='store_true', help='Use matching packages from origin/gh-pages')
    args = parser.parse_args()
    print(tree(args.downloads.resolve(), args.reuse))
