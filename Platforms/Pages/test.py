"""Verify the static download UI in a throwaway Headless Shell profile."""
from argparse import ArgumentParser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
import os
from pathlib import Path
import subprocess
import tempfile
from threading import Thread
import time
from urllib.parse import urlsplit


HERE = Path(__file__).resolve().parent


def run(shell, site, mode):
    manifests=list(site.glob('downloads/*/windows/manifest.json'))
    assert len(manifests)==1
    pack=json.loads(manifests[0].read_bytes())
    attempts={}
    page='index.html' if mode!='stream' else manifests[0].with_name('index.html').relative_to(site).as_posix()
    fixture=(HERE/'download.fixture.js').read_bytes()
    class Server(SimpleHTTPRequestHandler):
        def log_message(self,*args):
            pass

        def do_GET(self):
            name=urlsplit(self.path).path.lstrip('/')
            file=(site/name).resolve()
            if not file.is_relative_to(site) or not file.is_file():
                return self.send_error(404)
            attempts[file.name]=attempts.get(file.name,0)+1
            if mode=='stream' and file.name==pack['parts'][2]['name'] and attempts[file.name]==1:
                return self.send_error(503)
            data=file.read_bytes()
            if name==page:
                data=data.replace(b'</body>',b'<script>'+fixture+b'</script></body>')
            if mode=='corrupt' and file.name==pack['parts'][1]['name']:
                data=bytes([data[0]^8])+data[1:]
            kind={'.js':'text/javascript','.html':'text/html; charset=utf-8'}.get(file.suffix)
            self.send_response(200)
            self.send_header('Content-Type',kind or mimetypes.guess_type(file.name)[0] or 'application/octet-stream')
            self.send_header('Content-Length',str(len(data)))
            self.send_header('Cache-Control','no-store')
            self.end_headers()
            try:
                self.wfile.write(data)
            except (ConnectionResetError,ConnectionAbortedError,BrokenPipeError):
                if mode!='cancel' and file.name.startswith(pack['name']+'.'):
                    raise

    with tempfile.TemporaryDirectory(prefix='sunskim-download-',ignore_cleanup_errors=True) as temp, \
            ThreadingHTTPServer(('127.0.0.1',0),Server) as http:
        worker=Thread(target=http.serve_forever,daemon=True)
        worker.start()
        url='http://127.0.0.1:'+str(http.server_port)+'/'+page+'?'+mode
        folder=Path(temp)
        size='320,568' if mode in ('cancel','corrupt') else '1440,900'
        args=[str(shell),'--headless','--mute-audio','--no-first-run','--disable-gpu','--disable-sync',
              '--disable-extensions','--disable-component-update','--disable-background-networking',
              '--window-size='+size,'--user-data-dir='+str(folder/'profile'),url]
        log=folder/'capture.txt'
        with log.open('wb') as stream:
            opts={'creationflags':subprocess.CREATE_NO_WINDOW} if os.name=='nt' else {}
            p=subprocess.Popen(args,stdout=stream,stderr=stream,**opts)
            try:
                deadline=time.monotonic()+155
                while time.monotonic()<deadline:
                    txt=log.read_text('utf8',errors='replace')
                    problems=[s for s in txt.splitlines() if 'ZIP FAIL' in s or 'Uncaught ' in s]
                    if problems:
                        raise RuntimeError(problems[0][:350])
                    if 'ZIP PASS '+mode in txt:
                        counts=[attempts.get(part['name'],0) for part in pack['parts']]
                        if mode in ('stream','blob'):
                            assert 'ZIP HASH '+mode+' '+pack['sha256'] in txt and min(counts)>0
                            if mode=='stream':
                                assert counts[2]==2
                        if mode=='corrupt':
                            assert counts[1]==3 and sum(counts[2:])==0
                        print('PASS',mode,counts,flush=True)
                        return
                    if p.poll() is not None:
                        break
                    time.sleep(.15)
                raise RuntimeError('No result for '+mode)
            finally:
                if p.poll() is None:
                    p.terminate()
                    p.wait(timeout=15)
                http.shutdown()
                worker.join(timeout=5)


if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('shell',type=Path)
    parser.add_argument('site',type=Path)
    parser.add_argument('--case',choices=['cancel','corrupt','stream','blob','all'],default='all')
    opts=parser.parse_args()
    for name in (['cancel','corrupt','stream','blob'] if opts.case=='all' else [opts.case]):
        run(opts.shell.resolve(strict=True),opts.site.resolve(strict=True),name)
