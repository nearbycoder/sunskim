"""Play the downloaded game by its radar, with keys/mouse, touch or a virtual Xbox pad.

Only the parent fixture contains test code. The service worker installs the
unchanged release before the first shift. All subsequent game requests fail at
the origin, including during the six reloads of the full campaign.
"""
from argparse import ArgumentParser
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Event, Thread
from urllib.parse import urlsplit

from live import HERE, LOGS, ROOT, SAVES, launch


def play(shell, root, target, case, controller=False, touch=False):
    if not target.is_relative_to(LOGS) or target.suffix!='.json' or target.exists():
        raise ValueError('Use a fresh JSON path inside BuildLogs')
    game = [root/'play'/name for name in ('index.html','game.js','game.css','sw.js')]
    fixture = HERE/'offline-play.html'
    drivers = [HERE/'pad-route.js',HERE/'pad-campaign.js'] if controller else [HERE/'radar-route.js']
    body = fixture.read_bytes()
    assert body.count(b'run().catch(')==1
    if touch:
        drivers = [HERE/'touch-pointer.js', HERE/'touch-campaign.js']
        # Bind the existing synthetic fingers to the current iframe after
        # each offline reload. No script is injected into the game document.
        fingers = drivers[0].read_bytes().replace(b'export ', b'')
        pilot = (b'function fingerControls(window, mirror) {\n'
                 b'const {document,PointerEvent,innerWidth,innerHeight}=window;\n'
                 b'const requestAnimationFrame=window.requestAnimationFrame.bind(window);\n'
                 + fingers + b'\nreturn hands(mirror,1);\n}\n' + drivers[1].read_bytes())
    elif not controller:
        body = body.replace(b'width="800" height="450"',b'width="960" height="540"')
    if not touch:
        pilot = b'\n'.join(f.read_bytes() for f in drivers)
    body = body[:body.index(b'run().catch(')]+pilot+b'\n</script>\n'
    report = dict(case=case,records=[],events=[],samples=[],hashes={
        file.name:sha256(file.read_bytes()).hexdigest() for file in [*game,fixture,*drivers]})
    checkpoint = (LOGS/SAVES[case]).read_bytes() if case in SAVES else None
    if checkpoint:
        report['saveSha256'] = sha256(checkpoint).hexdigest()
    denied = Event()
    misses = []

    class Origin(SimpleHTTPRequestHandler):
        def log_message(self,*args):
            pass

        def reply(self,status,kind='text/plain',data=b''):
            self.send_response(status)
            self.send_header('Content-Type',kind)
            self.send_header('Content-Length',str(len(data)))
            self.send_header('Cache-Control','no-store')
            self.end_headers()
            if data:
                self.wfile.write(data)

        def do_POST(self):
            if self.path!='/deny-all-game-requests':
                return self.reply(404)
            denied.set()
            self.reply(204)

        def do_GET(self):
            name=urlsplit(self.path).path
            if name=='/fixture':
                return self.reply(200,'text/html; charset=utf-8',body)
            if name=='/checkpoint' and checkpoint:
                return self.reply(200,'application/json',checkpoint)
            if not name.startswith('/sunskim/'):
                return self.reply(404)
            if denied.is_set():
                if name!='/sunskim/play/sw.js':
                    misses.append(name)
                return self.reply(503)
            file = (root / name.removeprefix('/sunskim/')).resolve()
            if file.is_dir():
                file=(file/'index.html').resolve()
            if not file.is_relative_to(root) or not file.is_file():
                return self.reply(404)
            kind={'.js':'text/javascript','.webmanifest':'application/manifest+json',
                  '.html':'text/html; charset=utf-8','.woff2':'font/woff2'}.get(file.suffix)
            self.reply(200,kind or mimetypes.guess_type(file.name)[0] or 'application/octet-stream',file.read_bytes())

    with TemporaryDirectory(prefix='radar-',dir=LOGS,ignore_cleanup_errors=True) as directory, \
            ThreadingHTTPServer(('127.0.0.1',0),Origin) as origin, \
            target.with_suffix('.events').open('x',encoding='utf8',newline='\n') as trace:
        service=Thread(target=origin.serve_forever,daemon=True)
        service.start()
        base=Path(directory)
        args=['--headless','--mute-audio','--disable-background-networking','--disable-extensions',
              '--no-first-run','--disable-component-update','--disable-sync','--enable-gpu',
              '--no-default-browser-check','--window-size=880,880' if touch else '--window-size=980,560',
              '--force-device-scale-factor=1',
              '--user-data-dir='+str(base/'profile'),f'http://127.0.0.1:{origin.server_port}/fixture?case={case}']
        try:
            launch(shell,base,case,args,report,trace)
        finally:
            origin.shutdown()
            service.join(timeout=5)
    if not denied.is_set() or misses:
        raise RuntimeError('Unexpected network access after install '+str(misses[:5]))
    report['networkMisses']=len(misses)
    with target.open('x',encoding='utf8',newline='\n') as output:
        json.dump(report,output,indent=2)
        output.write('\n')


if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('shell',type=Path)
    parser.add_argument('report',type=Path)
    parser.add_argument('--docs',type=Path,default=ROOT/'docs')
    parser.add_argument('--case',choices=('first','late','remote','finale','campaign'),default='first')
    input_group=parser.add_mutually_exclusive_group()
    input_group.add_argument('--controller',action='store_true',help='Play using only a standard virtual gamepad')
    input_group.add_argument('--touch',action='store_true',help='Alternate portrait and landscape using touch only')
    args=parser.parse_args()
    play(args.shell.resolve(strict=True),args.docs.resolve(strict=True),args.report.resolve(),args.case,
         args.controller,args.touch)
