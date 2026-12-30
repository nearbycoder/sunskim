"""Run SUNSKIM fixtures using disposable headless profiles."""
import argparse
import base64
import os
import pathlib
import subprocess
import tempfile
import time

def run(shell, case='crew'):
    root=pathlib.Path(__file__).resolve().parents[1]
    with tempfile.TemporaryDirectory(prefix='sunskim-'+case+'-',ignore_cleanup_errors=True) as temp:
        folder=pathlib.Path(temp)
        out=folder/'fixture.js'
        opts={'creationflags':subprocess.CREATE_NO_WINDOW} if os.name=='nt' else {}
        subprocess.run(['bun','build','test/'+case+'.fixture.js','--outfile',str(out),'--target=browser',
            '--format=iife','--define=SUNSKIM_TEST:true'],cwd=root,check=True,**opts)
        if case=='camera':
            data=(root.parent/'docs/play/assets/fleet.bin').read_bytes()
            out.write_bytes(b"window.packedFleet='"+base64.b64encode(data)+b"';\n"+out.read_bytes())
        page=folder/'test.html'
        page.write_text('<!doctype html><textarea id="pair-input"></textarea><script src="fixture.js"></script>',encoding='utf8')
        log=folder/'console.txt'
        args=[str(shell),'--headless','--disable-background-networking','--disable-component-update',
            '--mute-audio','--no-first-run','--disable-sync','--disable-extensions','--disable-gpu',
            '--user-data-dir='+str(folder/'profile'),page.as_uri()]
        if case=='camera':
            args.remove('--disable-gpu')
            args[1:1]=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl']
        with log.open('wb') as f:
            p=subprocess.Popen(args,stdout=f,stderr=f,**opts)
            try:
                end=time.monotonic()+180
                while time.monotonic()<end:
                    text=log.read_text('utf8',errors='replace')
                    for line in text.splitlines():
                        if case=='camera' and 'Shader Error' in line:
                            raise SystemExit('WebGL program failed to compile')
                        if 'SUNTEST ' in line:
                            msg=line[line.index('SUNTEST '):].split('", source:')[0]
                            if 'SUNTEST PASS' in msg:
                                print(msg)
                                return
                            raise SystemExit(msg)
                    if p.poll() is not None: break
                    time.sleep(.1)
                raise SystemExit('No result from the isolated shell')
            finally:
                if p.poll() is None:
                    p.terminate()
                    p.wait(timeout=12)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('shell',type=pathlib.Path,help='Path to chrome-headless-shell')
    parser.add_argument('--case',choices=['crew','storage','plans','capacity','camera','all'],default='crew')
    args=parser.parse_args()
    for case in (['crew','storage','plans','capacity','camera'] if args.case=='all' else [args.case]):
        run(args.shell.resolve(strict=True),case)
