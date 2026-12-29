"""Assemble the offline campaign. Rebuild with bun Web/build.mjs first."""
from pathlib import Path
from hashlib import sha256
from argparse import ArgumentParser
import re
import json

ROOT=Path(__file__).resolve().parents[1]
DOCS=ROOT/'docs'
INVENTORY=json.loads((ROOT/'Web'/'runtime.json').read_text('utf-8'))
def inputs():
    yield from ('assets/'+name for name in INVENTORY['shared'])
    yield from ('play/'+name for name in INVENTORY['play'])
    for item in sorted((DOCS/'play/assets').iterdir()):
        if item.is_file() and item.suffix in ('.png','.bin','.webp','.mp3'):
            yield item.relative_to(DOCS).as_posix()

def contents(name):
    """Return one exact file for all portable builds and the release audit."""
    data=(DOCS/name).read_bytes()
    if name=='play/index.html':
        # Web manifests and service workers are exclusively for the installed PWA.
        data=re.sub(rb'<link rel="manifest"[^>]+>\s*',b'',data)
        data=data.replace(b'https://nearbycoder.github.io/sunskim/#download', b'https://nearbycoder.github.io/sunskim/')
        data=data.replace(b'./game.css?v=200',b'./game.css').replace(b'./game.js?v=200',b'./game.js')
    return data

def prepare(out):
    out=out.resolve()
    allowed=ROOT/'BuildLogs'
    if not out.is_relative_to(allowed) or out==allowed:
        raise SystemExit('Use a dedicated staging folder inside BuildLogs.')
    names=set(inputs())
    if out.exists():
        extra=[p.relative_to(out).as_posix() for p in out.rglob('*')
               if p.is_file() and p.relative_to(out).as_posix() not in names]
        if extra: raise SystemExit('Unexpected files in the staging folder. Use a clean new path.')
    stamp=sha256()
    for name in sorted(names):
        data=contents(name)
        dest=out/name
        dest.parent.mkdir(parents=True,exist_ok=True)
        dest.write_bytes(data)
        stamp.update(name.encode()+b'\0'+sha256(data).digest())
    print(f'{len(names)} files, {sum((out/k).stat().st_size for k in names):,} bytes. Input SHA-256 {stamp.hexdigest()}')
    return out

if __name__=='__main__':
    p=ArgumentParser()
    p.add_argument('--output',type=Path,default=ROOT/'BuildLogs'/'PortableSite')
    prepare(p.parse_args().output)
