"""Exercise a complete campaign with real IndexedDB in an isolated Headless Shell.

Pass --fast to advance without wall-clock delays. No rendering or input hooks
are needed. Only the QA driver is run. No user profile or page is opened.
"""
import argparse
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
import time
from urllib.parse import unquote


WEB = Path(__file__).resolve().parents[1]
SOURCES = ('src/shift.js', 'src/world.js', 'src/planet.js', 'src/drive.js', 'src/navigation.js',
           'src/freight.js', 'src/save.js', 'src/storage.js', '../Campaign/rules.js',
           '../Campaign/catalog.js', 'simulation/pilot.js', 'test/endurance.fixture.js')


def run(shell, dest, seed, fast):
    target = dest.resolve()
    if target.exists():
        raise ValueError('Choose a new report filename')
    target.parent.mkdir(parents=True, exist_ok=True)
    report = {'inputHashes': {f: sha256((WEB/f).read_bytes()).hexdigest() for f in SOURCES},
              'backend': 'IndexedDB', 'samples': [], 'records': []}
    events = target.with_suffix('.events')
    opts = {'creationflags': subprocess.CREATE_NO_WINDOW} if os.name == 'nt' else {}
    with tempfile.TemporaryDirectory(prefix='sunskim-soak-', ignore_cleanup_errors=True) as work, \
            events.open('x', encoding='utf8', newline='\n') as trace:
        work = Path(work)
        program = work/'script.js'
        subprocess.run(['bun', 'build', 'test/endurance.fixture.js', '--outfile', str(program),
                        '--target=browser', '--format=iife', '--minify', '--define=SUNSKIM_TEST:false'],
                       cwd=WEB, check=True, **opts)
        report['fixtureSha256'] = sha256(program.read_bytes()).hexdigest()
        page = work/'exercise.html'
        page.write_text('<!doctype html><meta charset="utf-8"><script src="script.js"></script>', 'utf8')
        url = page.as_uri()+f'?seed={seed}'+('&fast' if fast else '')
        args = [str(shell), '--headless', '--disable-background-networking', '--disable-component-update',
                '--mute-audio', '--no-first-run', '--disable-sync', '--disable-extensions', '--disable-gpu',
                '--user-data-dir='+str(work/'profile'), url]
        log = work/'console.log'
        with log.open('wb') as out, log.open('rb') as reader:
            proc = subprocess.Popen(args, stdout=out, stderr=out, **opts)
            deadline = time.monotonic() + (900 if fast else 15*3600)
            last = time.monotonic()
            fragment = b''
            try:
                while time.monotonic() < deadline and time.monotonic()-last < 750:
                    lines = (fragment+reader.read()).split(b'\n')
                    fragment = lines.pop()
                    for line in lines:
                        if b'Uncaught ' in line:
                            raise RuntimeError(line.decode(errors='replace')[:320])
                        match = re.search(rb'VESPER (start|sample|grade|FAIL|PASS) ([^"\s]+)', line)
                        if not match:
                            continue
                        last = time.monotonic()
                        name, payload = match.groups()
                        data = json.loads(unquote(payload.decode()))
                        print(name.decode(), json.dumps(data, separators=(',', ':')), file=trace, flush=True)
                        if name == b'FAIL':
                            raise RuntimeError(data)
                        if name == b'start':
                            report.update(data)
                            print('Started', data, flush=True)
                        elif name == b'grade':
                            report['records'].append(data)
                            if not fast or data['grade'] % 6 == 0:
                                print('Grade', data['grade'], data['minutes'], 'min',
                                      data['shipments'], 'shipments', data['ranks'], 'ranks', flush=True)
                        elif name == b'sample':
                            report['samples'].append(data)
                        elif name == b'PASS':
                            report.update(data)
                            if len(report['records']) != 72 or not data['finalReload']:
                                raise ValueError('Incomplete grade report')
                            with target.open('x', encoding='utf8', newline='\n') as result:
                                result.write(json.dumps(report, indent=2)+'\n')
                            print('PASS', data, flush=True)
                            return
                    if proc.poll() is not None:
                        break
                    time.sleep(.25 if fast else 1)
                raise RuntimeError('Incomplete run or missing heartbeat')
            finally:
                if proc.poll() is None:
                    proc.terminate()
                    proc.wait(timeout=20)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('shell', type=Path)
    parser.add_argument('report', type=Path)
    parser.add_argument('--seed', type=int, default=34)
    parser.add_argument('--fast', action='store_true')
    args = parser.parse_args()
    run(args.shell.resolve(strict=True), args.report, args.seed, args.fast)
