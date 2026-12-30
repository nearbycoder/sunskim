"""Run a real-time WebRTC campaign in a disposable Chrome Headless Shell.

Three independent simulations share the host's surface over ordinary WebRTC
channels. Only test clients on this machine receive the invitations. No
renderer, actual controller or Internet service is used.
"""
from argparse import ArgumentParser
from hashlib import sha256
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

from live import HERE, WEB, LOGS, ROOT, SAVES, launch


def run(shell, target, case):
    if not target.is_relative_to(LOGS) or target.suffix!='.json' or target.exists():
        raise ValueError('Choose a new JSON path inside BuildLogs')
    fixture = HERE/'crew-shift.fixture.js'
    sources = [fixture, HERE/'peers.js', WEB/'bun.lock', *sorted((WEB/'src').glob('*.js')),
               *sorted((ROOT/'Campaign').glob('*.js'))]
    report = dict(case=case,records=[],samples=[],events=[],hashes={
        f.relative_to(ROOT).as_posix():sha256(f.read_bytes()).hexdigest() for f in sources})
    with TemporaryDirectory(prefix='crew-',dir=LOGS,ignore_cleanup_errors=True) as tmp, \
            target.with_suffix('.events').open('x',encoding='utf8',newline='\n') as trace:
        base = Path(tmp)
        bundle = base/'shift.js'
        subprocess.run(['bun','build',str(fixture),'--outfile',str(bundle),'--target=browser',
                        '--define=SUNSKIM_TEST:true','--format=iife'],cwd=WEB,check=True)
        report['fixtureSha256'] = sha256(bundle.read_bytes()).hexdigest()
        if case in SAVES:
            data = (LOGS/SAVES[case]).read_bytes()
            report['saveSha256'] = sha256(data).hexdigest()
            before = 'window.checkpoint='+json.dumps(data.decode('utf8'))+';\n'
            bundle.write_bytes(before.encode('utf8')+bundle.read_bytes())
        page = base/'index.html'
        page.write_text('<!doctype html><textarea id="pair-input"></textarea><script src="shift.js"></script>',
                        encoding='utf8')
        args = ['--headless','--no-first-run','--disable-component-update','--disable-background-networking',
                '--disable-extensions','--no-default-browser-check','--disable-gpu','--mute-audio',
                '--disable-sync','--user-data-dir='+str(base/'profile'),page.as_uri()+'?case='+case]
        launch(shell,base,case,args,report,trace)
    with target.open('x',encoding='utf8',newline='\n') as f:
        f.write(json.dumps(report,indent=2)+'\n')


if __name__=='__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('shell',type=Path)
    parser.add_argument('report',type=Path)
    parser.add_argument('--case',choices=('first','late','remote','finale','campaign'),default='first')
    args = parser.parse_args()
    run(args.shell.resolve(strict=True),args.report.resolve(),args.case)
