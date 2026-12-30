"""Exercise the minified WebGL game, Service Worker and save across a network cutoff.

The test origin binds only to loopback, with a clean profile and no connection
to any running browser. Pass --docs to test a downloaded Pages mirror. Run the
optional Firefox and WebKitGTK tests on a private Linux display such as Xvfb.
"""
import argparse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import mimetypes
import os
import re
import secrets
from pathlib import Path
import subprocess
import sys
import tempfile
from threading import Thread, Event
import time
from urllib.parse import urlsplit


HERE = Path(__file__).resolve().parent


def release_id(root):
    body = (root/'play/sw.js').read_text('utf-8')
    return re.search(r"const BUILD_ID='([a-f0-9]{20})';", body)[1]


def exercise(shell, root, transfer=None, returned=None, previous=None, inputs=False, transient=False, plans=False,
             controller=False, size=None, mouse=False, engine='chromium', replacement=False):
    root = root.resolve(strict=True)
    installed = Event()
    fallback = []
    fixture = (HERE / 'offline-play.html').read_bytes()
    if replacement:
        fixture = fixture.replace(b'</script>', (HERE / 'replacement.js').read_bytes() + b'</script>')
    if controller:
        fixture = fixture.replace(b'</script>', (HERE / 'pad-route.js').read_bytes() + b'</script>')
        if size:
            fixture = fixture.replace(b'width="800" height="450"', b'width="%d" height="%d"' % tuple(size))
    if inputs:
        fixture = fixture.replace(b'</script>', (HERE / 'input-swap.js').read_bytes() + b'</script>')
    if mouse:
        fixture = fixture.replace(b'</script>', (HERE / 'mouse-route.js').read_bytes() + b'</script>')
    if plans:
        fixture = fixture.replace(b'const firstLoad=325', b'const firstLoad=6200')
        fixture = fixture.replace(b'</script>', (HERE / 'plan-layout.js').read_bytes() + b'</script>')
    endpoint = '/save-' + secrets.token_hex(24)
    update = Event()
    interrupt = Event()
    failed_assets = []
    interruptions = []
    if previous:
        previous = previous.resolve(strict=True)
        ids = (release_id(previous), release_id(root))
        if ids[0] == ids[1]:
            raise ValueError('Expected two different campaign workers')
        fixture = fixture.replace(b'const builds=null', ("const builds=['%s','%s']" % ids).encode('ascii'))
    saved = None
    outbound = []
    if transfer:
        if transfer.suffix != '.sunskim' or not 0 < transfer.stat().st_size <= 4194304:
            raise ValueError('Supply a small test campaign with the .sunskim extension')
        if returned and (returned.exists() or returned.suffix != '.sunskim'):
            raise ValueError('Use a new .sunskim path for the return file')
        saved = transfer.read_bytes()
        fixture = fixture.replace(b'const transferURL=null', b"const transferURL='" + endpoint.encode() + b"'")

    class Origin(SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def reply(self, status, kind='text/plain', data=b''):
            self.send_response(status)
            self.send_header('Content-Type', kind)
            self.send_header('Content-Length', str(len(data)))
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            if data:
                try:
                    self.wfile.write(data)
                except (BrokenPipeError, ConnectionAbortedError, ConnectionResetError):
                    # A rejected worker can cancel its remaining parallel fetches.
                    if not (previous and failed_assets):
                        raise

        def do_POST(self):
            if self.path == endpoint and saved:
                size = int(self.headers.get('Content-Length', 0))
                if outbound or not 0 < size <= 4194304:
                    return self.reply(400)
                outbound.append(self.rfile.read(size))
                return self.reply(204)
            if previous and self.path == '/stage-update':
                interrupt.set()
                update.set()
                return self.reply(204)
            if previous and self.path == '/repair-update' and failed_assets:
                interrupt.clear()
                return self.reply(204)
            if self.path == '/deny-all-game-requests':
                installed.set()
                self.reply(204)
            else:
                self.reply(404)

        def do_GET(self):
            path = urlsplit(self.path).path
            if path == '/fixture':
                return self.reply(200, 'text/html; charset=utf-8', fixture)
            if path == endpoint and saved:
                return self.reply(200, 'application/json', saved)
            if not path.startswith('/sunskim/'):
                return self.reply(404)
            if installed.is_set():
                fallback.append(path)
                return self.reply(503)
            if interrupt.is_set() and path == '/sunskim/play/game.js':
                failed_assets.append(path)
                return self.reply(200, 'text/javascript', b'// truncated fixture')
            current = previous if previous and not update.is_set() else root
            if (transient and current == root and not interrupt.is_set()
                    and self.path.startswith('/sunskim/play/assets/fleet.bin?v=')):
                interruptions.append(self.path)
                if len(interruptions) == 1:
                    return self.reply(503)
            file = (current / path[len('/sunskim/'):]).resolve()
            if file.is_dir():
                file = file / 'index.html'
            if not file.is_relative_to(current) or not file.is_file():
                return self.reply(404)
            kind = {'.js':'text/javascript','.webmanifest':'application/manifest+json',
                    '.html':'text/html; charset=utf-8','.woff2':'font/woff2'}.get(file.suffix)
            return self.reply(200, kind or mimetypes.guess_type(file.name)[0] or 'application/octet-stream', file.read_bytes())

    with tempfile.TemporaryDirectory(prefix='sunskim-release-', ignore_cleanup_errors=True) as temp, \
            ThreadingHTTPServer(('127.0.0.1', 0), Origin) as origin:
        service = Thread(target=origin.serve_forever, daemon=True)
        service.start()
        folder = Path(temp)
        url = 'http://127.0.0.1:%d/fixture' % origin.server_port
        if engine=='chromium':
            args = [str(shell), '--headless', '--disable-background-networking', '--disable-component-update',
                    '--no-first-run', '--disable-sync', '--disable-extensions', '--disable-default-apps',
                    '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio',
                    '--window-size=890,600', '--user-data-dir='+str(folder / 'profile'), url]
        else:
            args = [sys.executable,'-B',str(HERE/'linux-shell.py'),engine,str(folder/'profile'),url]
            if shell:
                args.append(str(shell))
        log = folder / 'console.log'
        with log.open('wb') as stream:
            opts = {'creationflags':subprocess.CREATE_NO_WINDOW} if os.name == 'nt' else {}
            p = subprocess.Popen(args, stdout=stream, stderr=stream, **opts)
            try:
                stop = time.monotonic()+(600 if controller else 390 if plans else 190)
                done = set()
                while time.monotonic()<stop:
                    lines = log.read_text('utf8', errors='replace').splitlines()
                    for line in lines:
                        if 'SUNTEST ' in line and line not in done:
                            done.add(line)
                            result = line[line.index('SUNTEST '):].split('", source:')[0].removesuffix('"')
                            if 'SUNTEST FAIL' in result:
                                raise RuntimeError(result)
                            if 'SUNTEST PASS' in result:
                                if not installed.is_set() or any(n!='/sunskim/play/sw.js' for n in fallback):
                                    raise RuntimeError('Worker did not serve content: '+str(fallback))
                                if transient:
                                    if len(interruptions) != 2 or interruptions[0] != interruptions[1]:
                                        raise RuntimeError('Expected one retry of the same versioned model')
                                    print('SUNTEST CHECKPOINT 503 recovery | one retry of the original model URL')
                                if previous and (interrupt.is_set() or not failed_assets):
                                    raise RuntimeError('Incomplete upgrade test')
                                if saved:
                                    if len(outbound) != 1:
                                        raise RuntimeError('Missing campaign export')
                                    if returned:
                                        with returned.open('xb') as out:
                                            out.write(outbound[0])
                                print(result, flush=True)
                                return
                            print(result, flush=True)
                    if p.poll() is not None:
                        break
                    time.sleep(.15)
                raise RuntimeError('Missing result. '+str(lines[-6:]))
            finally:
                if p.poll() is None:
                    p.terminate()
                    p.wait(timeout=45)
                origin.shutdown()
                service.join(timeout=5)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('shell', type=Path,nargs='?',help='Path to chrome-headless-shell or Firefox')
    parser.add_argument('--engine',choices=['chromium','firefox','webkitgtk'],default='chromium',
                        help='Use a private Linux display for Firefox or WebKitGTK')
    parser.add_argument('--docs', type=Path, default=HERE.parents[1] / 'docs')
    parser.add_argument('--transient', action='store_true', help='Interrupt a model fetch with a temporary 503')
    parser.add_argument('--inputs', action='store_true', help='Exercise keyboard, gamepad and touch transitions')
    parser.add_argument('--mouse', action='store_true', help='Check mouse look, sweep and wheel controls offline')
    parser.add_argument('--plans', action='store_true', help='Deliver a full load and exercise the four workshop plans offline')
    parser.add_argument('--replacement', action='store_true', help='Hold another IndexedDB transaction during reset and import')
    parser.add_argument('--controller', action='store_true', help='Drive the release using standard gamepad input alone')
    parser.add_argument('--size', type=int, nargs=2, metavar=('WIDTH','HEIGHT'), help='Controller test viewport')
    parser.add_argument('--previous', type=Path, help='Test an old site upgrading to --docs with a failed first attempt')
    parser.add_argument('--transfer', type=Path, help='Solo save with space for more than 100 dust and no active freight. Use a completed campaign with an empty tank for postgame travel.')
    parser.add_argument('--returned', type=Path, help='New file to receive the resumed browser campaign')
    args = parser.parse_args()
    if (args.engine!='webkitgtk') != bool(args.shell):
        parser.error('Supply an executable for Chromium or Firefox. Omit it for WebKitGTK.')
    if args.engine!='chromium' and not (sys.platform.startswith('linux') and os.getenv('DISPLAY')):
        parser.error('Run this test under a private Linux display such as Xvfb')
    if args.returned and not args.transfer:
        parser.error('--returned requires --transfer')
    if args.controller and (args.plans or args.inputs or args.transfer or args.previous or args.mouse or args.replacement):
        parser.error('--controller uses its own route and a fresh save')
    if args.size and (not args.controller or not all(320<=n<=3840 for n in args.size)):
        parser.error('--size requires --controller and a viewport between 320 and 3840 pixels per side')
    exercise(args.shell.resolve(strict=True) if args.shell else None, args.docs, transfer=args.transfer, returned=args.returned,
             previous=args.previous, inputs=args.inputs, transient=args.transient, plans=args.plans,
             controller=args.controller, size=args.size, mouse=args.mouse, engine=args.engine, replacement=args.replacement)
