"""Check the public guide in an isolated Chromium, Firefox or WebKitGTK profile.

Use Web/test/late-game.mjs, Web/test/endgame.mjs and a disposable -LongSmoke
or -LongShift test run. Only the generated slot and the QA fixtures are served.
"""
from argparse import ArgumentParser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from hashlib import sha256
import mimetypes
import os
from pathlib import Path
import re
import subprocess
import sys
from tempfile import TemporaryDirectory
from threading import Thread
import time
from urllib.parse import urlsplit

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def guide_fixtures(label, cached_cargo):
    if not re.fullmatch('[a-zA-Z0-9_-]+', label):
        raise ValueError('Use a Verify.ps1 label')
    folder = (ROOT/'QA'/label/'SaveGames').resolve(strict=True)
    if not folder.is_relative_to(ROOT/'QA'):
        raise ValueError('Expected a disposable QA save')
    slot, = folder.glob('SunskimTest_*.sun')
    if slot.resolve().parent != folder:
        raise ValueError('Unexpected save location')
    cargo=(ROOT/'BuildLogs/GuideCargo.sunskim').read_bytes() if cached_cargo else subprocess.run(
        ['bun',str(HERE/'guide-cargo.mjs')],stdout=subprocess.PIPE,timeout=30,check=True).stdout
    return {'/early':slot.read_bytes(), '/late':(ROOT/'BuildLogs/FleetTest.sunskim').read_bytes(),
            '/cargo':cargo,
            '/gate':(ROOT/'BuildLogs/Approach97.sunskim').read_bytes(),
            '/array':(ROOT/'BuildLogs/Approach99.sunskim').read_bytes(),
            '/fixture':(HERE/'field-guide.html').read_bytes()}


def check(shell, docs, label, engine='chromium', cached_cargo=False, controller=False, simulate_focus=False,
          touch_layout=False):
    if touch_layout:
        fixtures = {'/fixture':(HERE/'touch-layout.html').read_bytes()}
        print('SUNTEST touch layout', engine, sha256((docs/'play/game.css').read_bytes()).hexdigest(), flush=True)
    elif controller:
        fixtures = {'/fixture':(HERE/'controller-check.html').read_bytes()}
    else:
        fixtures = guide_fixtures(label,cached_cargo)
    if simulate_focus:
        fixtures['/fixture'] = fixtures['/fixture'].replace(b'const simulatedFocus=false;', b'const simulatedFocus=true;')
    if not controller and not touch_layout:
        print('SUNTEST guide', engine, sha256((docs/'guide/guide.js').read_bytes()).hexdigest(), flush=True)
    unexpected = []

    class Fixture(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def do_POST(self):
            unexpected.append('POST')
            self.send_error(405)

        def do_GET(self):
            path = urlsplit(self.path).path
            if path in fixtures:
                data = fixtures[path]
                kind = 'text/html; charset=utf-8' if path=='/fixture' else 'application/octet-stream'
            elif path.startswith('/sunskim/'):
                file = (docs/path.removeprefix('/sunskim/')).resolve()
                if file.is_dir():
                    file = file/'index.html'
                if not file.is_relative_to(docs) or not file.is_file():
                    unexpected.append('Unknown asset')
                    return self.send_error(404)
                if file.suffix not in ('.js','.html','.woff2','.png','.webp','.css','.jpg'):
                    unexpected.append('Unnecessary resource')
                    return self.send_error(403)
                data = file.read_bytes()
                kind = {'.js':'text/javascript','.html':'text/html; charset=utf-8',
                        '.woff2':'font/woff2','.webp':'image/webp'}.get(file.suffix) or mimetypes.guess_type(file)[0]
            else:
                unexpected.append('Unexpected path')
                return self.send_error(404)
            self.send_response(200)
            self.send_header('Content-Length', str(len(data)))
            self.send_header('Content-Type', kind)
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            self.wfile.write(data)

    with TemporaryDirectory(prefix='sunskim-field-', ignore_cleanup_errors=True) as temp, \
            ThreadingHTTPServer(('127.0.0.1',0),Fixture) as origin:
        service = Thread(target=origin.serve_forever, daemon=True)
        service.start()
        url=f'http://127.0.0.1:{origin.server_port}/fixture'
        if engine=='chromium':
            args = [str(shell),'--headless','--no-first-run','--disable-default-apps','--disable-extensions',
                    '--no-default-browser-check','--disable-sync','--disable-background-networking','--disable-gpu',
                    '--disable-component-update','--hide-scrollbars','--mute-audio','--window-size=1280,960',
                    '--user-data-dir='+str(Path(temp)/'profile'),url]
        else:
            args=[sys.executable,'-B',str(HERE/'linux-shell.py'),engine,str(Path(temp)/'profile'),url]
            if shell:
                args.append(str(shell))
        opts = {'creationflags':subprocess.CREATE_NO_WINDOW} if os.name=='nt' else {}
        log = Path(temp)/'test.log'
        with log.open('wb') as f:
            process = subprocess.Popen(args, stdout=f, stderr=f, **opts)
            end = time.monotonic()+100
            seen = set()
            try:
                while time.monotonic()<end and process.poll() is None:
                    for line in log.read_text('utf8', errors='replace').splitlines():
                        if 'Uncaught SyntaxError' in line:
                            raise RuntimeError(line[line.index('Uncaught SyntaxError'):].split('", source:')[0])
                        if 'SUNTEST ' not in line or line in seen:
                            continue
                        seen.add(line)
                        text = line[line.index('SUNTEST '):].split('", source:')[0].removesuffix('"')
                        print(text,flush=True)
                        if 'SUNTEST FAIL' in text or unexpected:
                            raise RuntimeError(text+' '+str(unexpected))
                        if 'SUNTEST PASS' in text:
                            return
                    time.sleep(.15)
                raise RuntimeError('No fixture result')
            finally:
                if process.poll() is None:
                    process.terminate()
                    process.wait(timeout=20)
                origin.shutdown()
                service.join(timeout=5)


if __name__=='__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('shell',type=Path,nargs='?')
    parser.add_argument('--engine',choices=['chromium','firefox','webkitgtk'],default='chromium')
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--controller-check',action='store_true',help='Test the optional controller preview with no saves')
    mode.add_argument('--touch-layout',action='store_true',help='Check the touch HUD and mirrored controls at phone and tablet sizes')
    parser.add_argument('--simulate-focus',action='store_true',
                        help='Simulate focus only in the controller fixture on an inactive display')
    parser.add_argument('--cached-cargo',action='store_true',help='Use BuildLogs/GuideCargo.sunskim from guide-cargo.mjs')
    parser.add_argument('--docs',type=Path,default=ROOT/'docs')
    parser.add_argument('--native-run',default='V2NativeSmoke')
    args = parser.parse_args()
    if args.simulate_focus and not args.controller_check:
        parser.error('Simulated focus requires --controller-check')
    if (args.engine!='webkitgtk')!=bool(args.shell):
        parser.error('Supply an executable for Chromium or Firefox. Omit it for WebKitGTK.')
    if args.engine!='chromium' and not (sys.platform.startswith('linux') and os.getenv('DISPLAY')):
        parser.error('Run this test on a private Linux display such as Xvfb')
    check(args.shell.resolve(strict=True) if args.shell else None,args.docs.resolve(strict=True),
          args.native_run,args.engine,args.cached_cargo,args.controller_check,args.simulate_focus,args.touch_layout)
