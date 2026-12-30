"""Build small, auditable download resources for one original Windows ZIP.

Only the deployment branch contains binary parts. Keep the menu, manual link,
lengths and SHA-256 values in source so a rebuilt site can be verified offline.
"""
from hashlib import sha256
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
PART = 48 * 1024 * 1024


def read(filename):
    return (HERE / filename).read_text(encoding='utf-8')


def describe(src, expected):
    pack = dict(name=src.name, size=src.stat().st_size, sha256=expected, parts=[])
    total = sha256()
    with src.open('rb') as data:
        while chunk := data.read(PART):
            total.update(chunk)
            name = f'{src.name}.{len(pack["parts"])+1:03}'
            pack['parts'].append(dict(name=name, size=len(chunk), sha256=sha256(chunk).hexdigest()))
    if total.hexdigest() != expected:
        raise ValueError('Windows ZIP changed during verification')
    return pack


def validate(pack, name, info):
    if not (pack['name'] == name and pack['size'] == info['bytes'] and pack['sha256'] == info['sha256']):
        raise ValueError('Incorrect Windows ZIP manifest')
    remaining = info['bytes']
    for i, part in enumerate(pack['parts'], 1):
        if not (remaining > 0 and part['name'] == f'{name}.{i:03}' and part['size'] == min(PART, remaining)
                and len(part['sha256']) == 64 and len(bytes.fromhex(part['sha256'])) == 32):
            raise ValueError('Invalid Windows ZIP part ' + str(i))
        remaining -= part['size']
    if remaining:
        raise ValueError('Missing parts of the Windows ZIP')
    return pack


def chunks(src, pack):
    total = sha256()
    with src.open('rb') as data:
        for part in pack['parts']:
            chunk = data.read(part['size'])
            if len(chunk) != part['size'] or sha256(chunk).hexdigest() != part['sha256']:
                raise ValueError('Wrong ZIP part ' + part['name'])
            total.update(chunk)
            yield part['name'], chunk
        if data.read(1) or total.hexdigest() != pack['sha256']:
            raise ValueError('Wrong ZIP checksum')


def dialog(version, manual):
    return read('transfer.html').replace('@MANUAL@', manual).replace('@VERSION@', version)


def resources(pack, version):
    script = read('download.js').replace('__PACKAGE__', json.dumps(pack, separators=(',', ':')))
    links = []
    for i, part in enumerate(pack['parts'], 1):
        links.append('        <a download href="./{}">Part {:02}<small>{:.1f} MB</small></a>'.format(
            part['name'], i, part['size'] / 1e6))
    body = read('manual.html')
    for token, value in {'@LINKS@': '\n'.join(links), '@COUNT@': str(len(links)),
                         '@SIZE@': f'{pack["size"]/1e6:.1f}', '@VERSION@': version,
                         '@HASH@': pack['sha256'], '@DIALOG@': dialog(version, '#files')}.items():
        body = body.replace(token, value)
    return {'index.html': body.encode('utf-8'), 'manifest.json': (json.dumps(pack, indent=2)+'\n').encode('ascii'),
            'download.js': script.encode('utf-8'), 'transfer.css': read('transfer.css').encode('utf-8')}
