"""Measure animation callbacks during a moving 14-item production route.

Run bun Web/test/late-game.mjs first unless measuring frame limits with
--controls caps, which starts a fresh campaign. Use an isolated Headless Shell
and report the returned renderer and the drawing buffer, not just the window.
"""
from argparse import ArgumentParser
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from contextlib import contextmanager
import json
import os
from pathlib import Path
import shutil
from statistics import mean, median
import subprocess
import tempfile
from threading import Thread
import time

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
LOGS = ROOT/'BuildLogs'


def exercise(shell, docs, size, seconds, controls='keys'):
    received = []
    width, height = map(int, size.split('x'))
    if not (320 <= width <= 4096 and 320 <= height <= 4096 and 2 <= seconds <= 30):
        raise ValueError('Unsupported window or duration')
    with tempfile.TemporaryDirectory(prefix='sunskim-pacing-', ignore_cleanup_errors=True) as scratch:
        temp = Path(scratch)
        site = temp/'public'
        shutil.copytree(docs, site/'sunskim')
        fixture = 'frame-cap.html' if controls=='caps' else 'frame-pacing.html'
        shutil.copyfile(HERE/fixture, site/'frame-pacing.html')
        if controls=='touch':
            # Run the contact helper in the test iframe's realm. Its document
            # and viewport must match the game. Nothing gets added to docs.
            library = (HERE/'touch-pointer.js').read_bytes()
            (site/'timing-hands.js').write_bytes(library+b'\nwindow.timingHands=hands;\n')
        sources = {'gameSha256': sha256((site/'sunskim/play/game.js').read_bytes()).hexdigest(),
                   'fixtureSha256': sha256((site/'frame-pacing.html').read_bytes()).hexdigest()}
        if controls!='caps':
            shutil.copyfile(LOGS/'FleetTest.sunskim', site/'test-save')
            sources['saveSha256'] = sha256((site/'test-save').read_bytes()).hexdigest()

        class Origin(SimpleHTTPRequestHandler):
            extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.js':'text/javascript',
                              '.webmanifest':'application/manifest+json', '.woff2':'font/woff2'}

            def __init__(self, *args, **kwargs):
                super().__init__(*args, directory=str(site), **kwargs)

            def log_message(self, *args):
                pass

            def do_POST(self):
                length = int(self.headers.get('Content-Length', 0))
                if (self.path != '/samples' or received or not 0 < length < 8*1024*1024 or
                        self.headers.get('Origin') != f'http://127.0.0.1:{origin.server_port}'):
                    self.send_error(403)
                    return
                received.append(json.loads(self.rfile.read(length)))
                self.send_response(204)
                self.end_headers()

        with ThreadingHTTPServer(('127.0.0.1', 0), Origin) as origin:
            service = Thread(target=origin.serve_forever, daemon=True)
            service.start()
            url = f'http://127.0.0.1:{origin.server_port}/frame-pacing.html?seconds={seconds}&controls={controls}'
            args = [str(shell), '--headless', '--disable-background-networking', '--disable-extensions',
                    '--disable-component-update', '--no-first-run', '--disable-sync', '--enable-gpu',
                    '--no-default-browser-check', '--mute-audio', '--force-device-scale-factor=1',
                    f'--window-size={width},{height}', '--user-data-dir='+str(temp/'profile'), url]
            opts = {'creationflags':subprocess.CREATE_NO_WINDOW} if os.name == 'nt' else {}
            console = temp/'console.txt'
            with console.open('wb') as log:
                process = subprocess.Popen(args, stdout=log, stderr=log, **opts)
                try:
                    timeout = time.monotonic()+150+14*(seconds+3)
                    seen = set()
                    while process.poll() is None and time.monotonic() < timeout:
                        lines = console.read_text('utf-8', errors='replace').splitlines()
                        for line in lines:
                            if 'SUNTEST ' not in line or line in seen:
                                continue
                            msg = line[line.index('SUNTEST '):].split('", source:')[0]
                            seen.add(line)
                            print(msg, flush=True)
                            if 'SUNTEST FAIL' in msg:
                                raise RuntimeError(msg)
                            if 'SUNTEST PASS' in msg and len(received)==1:
                                return {**received[0], **sources}
                        time.sleep(.25)
                    raise RuntimeError('No result. '+str(lines[-5:]))
                finally:
                    if process.poll() is None:
                        process.terminate()
                        process.wait(timeout=20)
                    origin.shutdown()
                    service.join(timeout=5)


@contextmanager
def gpu_samples(enabled):
    """Record aggregate device load only, including a pre-launch baseline."""
    samples = []
    if not enabled:
        yield samples
        return
    smi = shutil.which('nvidia-smi')
    if not smi:
        raise RuntimeError('GPU sampling requires nvidia-smi')
    args = [smi, '--query-gpu=utilization.gpu,power.draw', '--format=csv,noheader,nounits',
            '--id=0', '--loop=2']
    opts = {'creationflags':subprocess.CREATE_NO_WINDOW} if os.name == 'nt' else {}
    with tempfile.TemporaryFile() as measurements:
        process = subprocess.Popen(args, stdout=measurements, stderr=subprocess.DEVNULL, **opts)
        try:
            # A short lead-in captures load before launching the test browser.
            time.sleep(2.5)
            if process.poll() is not None:
                raise RuntimeError('GPU sampling unavailable')
            yield samples
        finally:
            if process.poll() is None:
                process.terminate()
                process.wait(timeout=10)
            measurements.seek(0)
            for line in measurements.read().decode('ascii', errors='replace').splitlines():
                try:
                    load, watts = map(float, line.split(','))
                except ValueError:
                    continue
                if 0 <= load <= 100 and 0 <= watts <= 2000:
                    samples.append({'percent':load, 'watts':watts})


def metrics(intervals):
    times = sorted(intervals)
    if len(times) < 2 or times[0] < 0 or sum(times) == 0:
        raise ValueError('Invalid frame data')
    n = len(times)
    return dict(frames=n, seconds=round(sum(times)/1e6, 3), fps=round(n*1e6/sum(times), 2),
                p50ms=times[n//2]/1000, p99ms=times[int(n*.99)]/1000, maxMs=times[-1]/1000,
                over25ms=sum(t>25000 for t in times), over50ms=sum(t>50000 for t in times))


def summarize(report):
    if report['controls']=='caps':
        if [p['limit'] for p in report['phases']] != [30,60,90,120,0]:
            raise ValueError('Incomplete frame limit route')
        for phase in report['phases']:
            meter = phase['meter']
            if (len(meter)!=len(phase['updates']) or not all(isinstance(n,(int,float)) and
                    0<n<1000 for n in meter) or min(phase['width'],phase['endWidth'],phase['cargo'])<=0):
                raise ValueError('Missing meter, drawing buffer or cargo readings')
            phase['metrics'] = dict(callbacks=metrics(phase['callbacks']), updates=metrics(phase['updates']),
                                    meanMeter=round(mean(meter),2), medianMeter=median(meter),
                                    startWidth=phase['width'], endWidth=phase['endWidth'])
        return
    if len(report['phases']) != 14:
        raise ValueError('Missing equipment')
    values = []
    for phase in report['phases']:
        intervals = phase['intervals']
        phase['metrics'] = metrics(intervals)
        values.extend(intervals)
    report['summary'] = metrics(values)


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('shell', type=Path)
    parser.add_argument('--docs', type=Path, default=ROOT/'docs')
    parser.add_argument('--viewport', default='1920x1080')
    parser.add_argument('--seconds', default=6, type=int, help='Measured time per tool or vehicle')
    parser.add_argument('--controls', choices=['keys','pad','touch','caps'], default='keys',
                        help='Input for 14 movement passes, or caps for five fixed-duration frame limits')
    parser.add_argument('--output', type=Path, default=LOGS/'FramePacing.json')
    parser.add_argument('--sample-gpu', action='store_true', help='Sample overall load on NVIDIA device 0')
    args = parser.parse_args()
    dest = args.output.resolve()
    if not dest.is_relative_to(LOGS) or dest.exists():
        parser.error('Choose a new output file in BuildLogs')
    with gpu_samples(args.sample_gpu) as samples:
        report = exercise(args.shell.resolve(strict=True), args.docs.resolve(strict=True), args.viewport, args.seconds,
                          args.controls)
    if report['controls']!=args.controls:
        raise RuntimeError('Wrong input route')
    if args.sample_gpu:
        if not samples:
            raise RuntimeError('No GPU samples recorded')
        report['gpu'] = samples
        print('Overall GPU usage, first and mean %', samples[0]['percent'],
              round(sum(s['percent'] for s in samples)/len(samples), 1))
    summarize(report)
    print(report['renderer'], report['width'], report['height'], report.get('summary',''))
    with dest.open('x', encoding='utf-8') as file:
        json.dump(report, file)
