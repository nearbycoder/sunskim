"""Run a rendered browser campaign in a disposable, muted Headless Shell profile.

Use 'first' to drive to the first workshop bill, 'campaign' for a complete shift,
or 'late', 'remote' and 'finale' for generated endgame checkpoints. No game
commands or debug APIs are added to the production build. Pass --touch portrait
or --touch landscape for the synthetic multi-touch pilot instead.
"""
from argparse import ArgumentParser
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
import subprocess
import sys
from tempfile import TemporaryDirectory
from threading import Thread
import time
from urllib.parse import unquote

HERE = Path(__file__).resolve().parent
WEB = HERE.parent
ROOT = WEB.parent
LOGS = ROOT/'BuildLogs'
sys.path.insert(0, str(ROOT/'Platforms'))
from prepare import prepare

SAVES = {'late':'FleetTest.sunskim', 'remote':'Approach97.sunskim', 'finale':'Approach99.sunskim'}


def launch(shell, base, case, args, report, trace):
    log = base/'browser.log'
    maximum = 15*3600 if case=='campaign' else 360
    opts = {'creationflags':subprocess.CREATE_NO_WINDOW} if os.name == 'nt' else {}
    with log.open('wb') as out, log.open('rb') as reader:
        proc = subprocess.Popen([str(shell), *args], stdout=out, stderr=out, **opts)
        start = last = time.monotonic()
        fragment = b''
        try:
            while time.monotonic()-start < maximum and time.monotonic()-last < 640:
                lines = (fragment+reader.read()).split(b'\n')
                fragment = lines.pop()
                for raw in lines:
                    if b'Uncaught ' in raw:
                        raise RuntimeError(raw.decode(errors='replace')[:440])
                    result = re.search(rb'SUNLIVE (start|event|sample|grade|PASS|FAIL) ([^"\s]+)',raw)
                    if not result:
                        continue
                    last = time.monotonic()
                    name, value = result.groups()
                    data = json.loads(unquote(value.decode()))
                    print(name.decode(),json.dumps(data,separators=(',',':')),file=trace,flush=True)
                    if name==b'FAIL':
                        raise RuntimeError(data)
                    if name==b'start':
                        report.update(data)
                        print('Start',case,data['renderer'],flush=True)
                    if name==b'sample':
                        report['samples'].append(data)
                    if name==b'event':
                        report['events'].append(data)
                        print('Event',data,flush=True)
                    if name==b'grade':
                        report['records'].append(data)
                        print('Grade',data['grade'],data['kit'],data['wallInterval'],'seconds',
                              data['trips'],'deliveries',data['saves'],'saves',flush=True)
                    if name==b'PASS':
                        report.update(data)
                        report['processSeconds']=round(time.monotonic()-start,3)
                        if case=='campaign' and (len(report['records'])!=72 or data['wall']<8*3600
                                                  or data['wall']>report['processSeconds']+2):
                            raise RuntimeError('Invalid wall time')
                        print('PASS',case,data,flush=True)
                        return
                if proc.poll() is not None:
                    break
                time.sleep(1 if case=='campaign' else .2)
            raise RuntimeError('No heartbeat or incomplete run')
        finally:
            if proc.poll() is None:
                proc.terminate()
                proc.wait(timeout=20)


def run(shell, target, case, touch=None, mirror=False):
    if not target.is_relative_to(LOGS) or target.suffix!='.json' or target.exists():
        raise ValueError('Use a new JSON file in BuildLogs')
    report = dict(records=[],samples=[],events=[])
    fixture = 'handset.fixture.js' if touch else 'live.fixture.js'
    files = [*sorted((WEB/'src').glob('*.js')), *sorted((ROOT/'Campaign').glob('*.js')), HERE/fixture]
    if touch:
        files.extend([HERE/'touch-pointer.js', ROOT/'docs/play/game.css', ROOT/'docs/play/index.html'])
    report['hashes'] = {f.relative_to(ROOT).as_posix():sha256(f.read_bytes()).hexdigest() for f in files}
    opts = {'creationflags':subprocess.CREATE_NO_WINDOW} if os.name == 'nt' else {}
    with TemporaryDirectory(prefix='live-',dir=LOGS,ignore_cleanup_errors=True) as tmp, \
            target.with_suffix('.events').open('x',encoding='utf8',newline='\n') as trace:
        base=Path(tmp)
        site=prepare(base/'site')
        program=site/'play/game.js'
        report['releaseSha256']=sha256(program.read_bytes()).hexdigest()
        subprocess.run(['bun','build','test/'+fixture,'--target=browser','--format=iife','--minify',
                        '--define=SUNSKIM_TEST:true','--outfile',str(program)],cwd=WEB,check=True,**opts)
        report['fixtureSha256']=sha256(program.read_bytes()).hexdigest()
        if case in SAVES:
            body=(LOGS/SAVES[case]).read_bytes()
            (site/'checkpoint').write_bytes(body)
            report['saveSha256']=sha256(body).hexdigest()

        class Origin(SimpleHTTPRequestHandler):
            extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.js':'text/javascript',
                              '.woff2':'font/woff2','.webp':'image/webp'}

            def __init__(self,*args,**kwargs):
                super().__init__(*args,directory=str(site),**kwargs)

            def log_message(self,*args):
                pass

        with ThreadingHTTPServer(('127.0.0.1',0),Origin) as origin:
            service=Thread(target=origin.serve_forever,daemon=True)
            service.start()
            url=f'http://127.0.0.1:{origin.server_port}/play/?case={case}'
            size = {'portrait':'390,844','landscape':'844,390',None:'960,540'}[touch]
            if mirror:
                url += '&mirror=1'
            args=['--headless','--mute-audio','--disable-background-networking','--disable-extensions',
                  '--no-first-run','--disable-component-update','--disable-sync','--enable-gpu',
                  '--no-default-browser-check','--window-size='+size,'--force-device-scale-factor=1',
                  '--user-data-dir='+str(base/'profile'),url]
            try:
                launch(shell,base,case,args,report,trace)
            finally:
                origin.shutdown()
                service.join(timeout=10)
        with target.open('x',encoding='utf8',newline='\n') as fp:
            fp.write(json.dumps(report,indent=2)+'\n')


if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('shell',type=Path)
    parser.add_argument('report',type=Path)
    parser.add_argument('--case',choices=('first','late','remote','finale','campaign'),default='first')
    parser.add_argument('--touch',choices=('portrait','landscape'))
    parser.add_argument('--mirror',action='store_true',help='Use the right-side movement pad and fixed position')
    args=parser.parse_args()
    if args.mirror and not args.touch:
        parser.error('--mirror requires --touch')
    run(args.shell.resolve(strict=True),args.report.resolve(),args.case,args.touch,args.mirror)
