"""Build diagnostic-only copies of both desktop launchers with a private self-test.

The normal build does not define SUNSKIM_PLAYTEST or embed the probe.
"""
import argparse
import json
from pathlib import Path
import subprocess
import tempfile

import build


def test_windows(program):
    with tempfile.TemporaryDirectory(prefix='sunskim-probe-', ignore_cleanup_errors=True) as work:
        result = subprocess.run([str(program)], cwd=work, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                                creationflags=subprocess.CREATE_NO_WINDOW, timeout=150)
        lines = [line for line in result.stdout.decode('utf-8', errors='replace').splitlines()
                 if line.startswith('SUNTEST ')]
        print('\n'.join(lines), flush=True)
        if result.returncode or not lines or 'SUNTEST PASS' not in lines[-1]:
            raise RuntimeError(f'Windows gameplay probe failed (exit {result.returncode})')


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('portable_root', type=Path)
    p.add_argument('--wsl', default='Ubuntu')
    p.add_argument('--target', choices=['windows', 'linux', 'both'], default='both')
    args = p.parse_args()
    dest = build.CHECK.parent / 'probes'
    for folder in (build.CACHE, build.WORK, build.CHECK, dest):
        folder.mkdir(parents=True, exist_ok=True)
    linux = build.Linux(args.wsl)
    build.prepare_sdks(linux)
    build.campaign(args.portable_root.resolve(strict=True))
    js = (build.HERE / 'tests' / 'play.js').read_text('ascii')
    (build.WORK / 'playtest.h').write_text('static const char gameProbe[] = '+json.dumps(js)+';\n', 'ascii')
    if args.target != 'windows':
        probe = dest / 'SunskimTest'
        probe.write_bytes(build.build_linux(linux, playtest=True))
        print('Private Linux test program', probe, flush=True)
    if args.target != 'linux':
        probe = dest / 'SunskimTest.exe'
        probe.write_bytes(build.build_windows(playtest=True))
        test_windows(probe)


if __name__ == '__main__':
    main()
