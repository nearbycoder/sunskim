"""Stage a GitHub Pages mirror with self-contained, verified downloads.

Use the normal docs tree when GitHub Releases has the assets. This variant
supports a static-only host with a 100 MiB object limit. It never changes
the game, the original downloads or the source website.
"""
from argparse import ArgumentParser
from hashlib import sha256
import json
from pathlib import Path
from shutil import copyfile, copytree
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from release import BASE, DEST, FILES, ROOT, DOCS, SUMS, VERSION, digest, render_site, require

PART = 48*1024*1024
LIMIT = 100*1024*1024
PREFIX = f'downloads/{VERSION}/'
REPO = 'https://github.com/nearbycoder/sunskim'


def write(path, value):
    path.write_text(value, 'utf-8', newline='\n')


def read(name):
    return (HERE/name).read_text('utf-8')


def installer(src, directory, expected):
    directory.mkdir()
    pack = dict(name=src.name, size=src.stat().st_size, sha256=expected, parts=[])
    total = sha256()
    with src.open('rb') as data:
        while chunk := data.read(PART):
            total.update(chunk)
            name = src.name+'.'+str(1+len(pack['parts'])).zfill(3)
            (directory/name).write_bytes(chunk)
            pack['parts'].append(dict(name=name, size=len(chunk), sha256=sha256(chunk).hexdigest()))
    require(total.hexdigest()==expected, 'Input ZIP changed during staging')
    write(directory/'manifest.json', json.dumps(pack, indent=2)+'\n')
    script = read('download.js').replace('__PACKAGE__',json.dumps(pack,separators=(',',':')))
    write(directory/'download.js',script)
    copyfile(HERE/'transfer.css',directory/'transfer.css')
    links = []
    for index, part in enumerate(pack['parts'],1):
        links.append('        <a download href="./{}">Part {:02}<small>{:.1f} MB</small></a>'.format(
            part['name'], index, part['size']/1e6))
    body = read('manual.html')
    for token,value in {'@LINKS@':'\n'.join(links),'@COUNT@':str(len(links)), '@SIZE@':f'{pack["size"]/1e6:.1f}',
                        '@VERSION@':VERSION, '@HASH@':expected,
                        '@DIALOG@':read('transfer.html').replace('@MANUAL@','#files')}.items():
        body=body.replace(token,value)
    write(directory/'index.html',body)
    print(f'{len(links)} checked parts, complete Windows ZIP SHA-256 {expected}')


def build(dest, downloads):
    dest=dest.resolve()
    require(dest.is_relative_to(ROOT/'BuildLogs') and dest != ROOT/'BuildLogs',
            'Stage under a new directory in BuildLogs')
    require(not dest.exists(), 'Choose a new staging directory')
    files = {key:downloads/name for key,name in FILES.items()}
    original=(DOCS/'index.html').read_text('utf-8')
    require(render_site(files,original)==original, 'Run Platforms/release.py --write first')
    sums={name:h for h,name in [line.split('  ') for line in (downloads/SUMS).read_text('ascii').splitlines()]}
    require(set(sums)==set(FILES.values()),'Unexpected download inventory')
    copytree(DOCS,dest)
    out=dest/PREFIX
    out.mkdir(parents=True)
    copyfile(downloads/SUMS,out/SUMS)
    page=original.replace(BASE+SUMS,'./'+PREFIX+SUMS)
    page=page.replace(f'{REPO}/releases/tag/v{VERSION}',f'{REPO}/blob/v{VERSION}/ReleaseNotes.md')
    for key,path in files.items():
        require(digest(path)==sums[path.name],f'Download hash mismatch {path.name}')
        if key=='unreal':
            installer(path,out/'windows',sums[path.name])
            page=page.replace(BASE+path.name,'./'+PREFIX+'windows/')
        else:
            copyfile(path,out/path.name)
            require(digest(out/path.name)==sums[path.name], 'Copied asset mismatch')
            page=page.replace(f'href="{BASE+path.name}"', f'href="./{PREFIX+path.name}" download')
    require(BASE not in page, 'A release link is missing from the mirror')
    footer=read('transfer.html').replace('@MANUAL@','./'+PREFIX+'windows/#files')
    tags=f'  <link rel="stylesheet" href="./{PREFIX}windows/transfer.css">\n'
    tags+=f'  <script src="./{PREFIX}windows/download.js" defer></script>\n'
    page=page.replace('</head>',tags+'</head>').replace('</body>',footer+'</body>')
    write(dest/'index.html',page)
    names=sorted(p for p in dest.rglob('*') if p.is_file())
    total=sum(p.stat().st_size for p in names)
    require(total<1_000_000_000 and max(p.stat().st_size for p in names)<LIMIT,
            'Site exceeds the static hosting limit')
    require((dest/'.nojekyll').is_file(), 'Missing .nojekyll marker')
    print(f'Static mirror ready. {len(names)} files, {total:,} bytes.')


if __name__=='__main__':
    p=ArgumentParser(description=__doc__)
    p.add_argument('target',type=Path)
    p.add_argument('--downloads',default=DEST,type=Path)
    args=p.parse_args()
    build(args.target,args.downloads)
