"""Create the Pages Git tree from HEAD:docs plus the six verified site downloads.

Only writes local Git objects. Does not update refs, the checkout, or the user's
index. Use --reuse to keep the current portable packages when updating the site.
"""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
import os
import subprocess
import sys
import tempfile

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from release import DEST, INVENTORY, PAGE_FILES, PREFIX, ROOT, asset_url, published_files, require


# Keep versioned links from the previous site usable. This is the published
# downloads/2.0.1 tree, fetched with the gh-pages branch.
ARCHIVE = {'downloads/2.0.1/': 'f052fb506a5beb28637203cf50272ebbaf95136b'}


def tree(downloads, reuse=False):
    env = os.environ.copy()

    def git(*args, data=None):
        return subprocess.run(['git', *args], cwd=ROOT, input=data, stdout=subprocess.PIPE,
                              check=True, env=env).stdout

    inventory = published_files()
    require(git('show', 'HEAD:'+INVENTORY.relative_to(ROOT).as_posix()) == INVENTORY.read_bytes(),
            'Commit the verified inventory before publishing')
    home = git('show', 'HEAD:docs/index.html').decode('utf-8')
    require(not git('ls-tree', 'HEAD:docs', 'downloads'), 'Keep downloads outside the source site')
    for name in inventory:
        require(home.count('href="'+asset_url(name)+'"') == 1, 'Check the homepage link for '+name)
    with tempfile.TemporaryDirectory(prefix='sunskim-pages-') as temp:
        env['GIT_INDEX_FILE'] = str(Path(temp)/'index')
        git('read-tree', 'HEAD:docs')
        allowed = {PREFIX+n for n in PAGE_FILES}
        for prefix, subtree in ARCHIVE.items():
            git('read-tree', '--prefix='+prefix, subtree)
            allowed.update(prefix+n for n in git('ls-tree','-r','--name-only',subtree).decode().splitlines())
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
            blob = git('hash-object', '-w', '--stdin', data=data).decode('ascii').strip()
            git('update-index', '--add', '--cacheinfo', '100644,'+blob+','+dest)
        result = git('write-tree').decode('ascii').strip()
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
