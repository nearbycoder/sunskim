"""Build and verify both desktop downloads from a staged campaign on Windows."""

import argparse
import concurrent.futures
import gzip
import hashlib
from html.parser import HTMLParser
import io
import os
from pathlib import Path
import re
import shlex
import shutil
import struct
import subprocess
import tarfile
from urllib.parse import urljoin, urlsplit
import zipfile

from PIL import Image

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
TOOLS = REPO / "Tools" / "DesktopV2"
CACHE = TOOLS / "cache"
WORK = TOOLS / "work"
CHECK = REPO / "BuildLogs" / "DesktopV2" / "archive check"
LIMIT = 95 * 1024**2
EPOCH = 1767225600  # Fixed archive timestamp. Jan 1, 2026 00:00 UTC.
MIME = {
    ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript",
    ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm",
    ".bin": "application/octet-stream", ".glb": "model/gltf-binary",
    ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
    ".svg": "image/svg+xml", ".webp": "image/webp", ".avif": "image/avif",
    ".ico": "image/x-icon", ".gif": "image/gif", ".woff": "font/woff",
    ".woff2": "font/woff2", ".ttf": "font/ttf", ".otf": "font/otf",
    ".mp3": "audio/mpeg", ".wav": "audio/wav", ".ogg": "audio/ogg",
    ".m4a": "audio/mp4", ".opus": "audio/ogg", ".mp4": "video/mp4",
    ".webm": "video/webm", ".txt": "text/plain", ".webmanifest": "application/manifest+json",
}
CSP = ("default-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; "
       "script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; "
       "font-src 'self'; connect-src 'self'; media-src 'self' blob:; manifest-src 'self'; "
       "frame-src 'none'; worker-src 'none'")


def run(args, *, cwd=WORK, env=None, capture=False):
    result = subprocess.run([str(a) for a in args], cwd=cwd, env=env, check=True,
                            stdout=subprocess.PIPE if capture else None)
    if capture:
        return result.stdout.decode("utf-8", errors="replace").strip()


class Linux:
    """Run only the requested compiler or check, without shell startup or WSLg."""

    def __init__(self, distro):
        self.prefix = ["wsl.exe", "-d", distro, "--exec", "env", "-i",
                       "PATH=/usr/bin:/bin", "LANG=C.UTF-8", "LC_ALL=C.UTF-8"]
        base = self("pwd", capture=True)
        if not base.startswith("/") or not base.endswith("/Tools/DesktopV2/work"):
            raise RuntimeError(f"WSL cannot access the private build folder ({base!r})")
        self.prefix += [f"HOME={base}", f"TMPDIR={base}", f"XDG_CACHE_HOME={base}/cache",
                        f"XDG_CONFIG_HOME={base}/config", f"XDG_DATA_HOME={base}/data"]

    def __call__(self, *args, **kwargs):
        return run([*self.prefix, *args], **kwargs)


def fetch(line):
    digest, url = line.split()
    path = CACHE / url.rsplit("/", 1)[-1]
    if not path.exists():
        tmp = path.with_suffix(path.suffix + ".partial")
        run(["curl.exe", "--disable", "--fail", "--silent", "--show-error", "--location",
             "--proto", "=https", "--proto-redir", "=https", "--retry", "3",
             "--max-time", "150", url, "--output", tmp])
        if hashlib.sha256(tmp.read_bytes()).hexdigest() != digest:
            raise ValueError(f"Invalid download digest for {url}")
        tmp.replace(path)
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError(f"Invalid cached SDK digest for {path}")
    return path


def prepare_sdks(linux):
    pins = (HERE / "SDK.sha256").read_text(encoding="ascii").splitlines()
    pins = [line for line in pins if line and not line.startswith("#")]
    with concurrent.futures.ThreadPoolExecutor(4) as pool:
        packages = list(pool.map(fetch, pins))
    notices = {}
    for path in packages:
        if path.suffix == ".deb":
            linux("dpkg-deb", "--extract", "../cache/" + path.name, "../linux")
        elif path.suffix == ".nupkg":
            with zipfile.ZipFile(path) as package:
                for name in ("include/WebView2.h", "x64/WebView2LoaderStatic.lib"):
                    (WORK / Path(name).name).write_bytes(package.read("build/native/" + name))
                for name in ("LICENSE.txt", "NOTICE.txt"):
                    notices["Licenses/WebView2-" + name] = package.read(name)
    return notices


class HtmlChecks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "script" and not attrs.get("src"):
            if attrs.get("type", "").lower() not in ("application/json", "application/ld+json"):
                raise ValueError("Package JavaScript as local files. Inline scripts violate the desktop CSP.")
        if tag in ("script", "img", "source", "audio", "video"):
            self.refs.append(attrs.get("src"))
        if tag == "link" and attrs.get("rel") in ("stylesheet", "preload", "icon", "apple-touch-icon"):
            self.refs.append(attrs.get("href"))


def check_references(files):
    html = HtmlChecks()
    html.feed(files["play/index.html"].decode("utf-8"))
    refs = html.refs + re.findall(r"""url\(\s*['"]?([^'")\s]+)""",
                                  files["play/game.css"].decode("utf-8"))
    for ref in refs:
        if not ref or ref.startswith(("data:", "#")):
            continue
        parsed = urlsplit(urljoin("https://sunskim.invalid/play/index.html", ref))
        if parsed.netloc != "sunskim.invalid" or parsed.path.lstrip("/") not in files:
            raise ValueError(f"Missing or external page asset: {ref}")


def prepare_entry(data):
    html = data.decode("utf-8")
    # Both engines parse the same local-only policy before any page resources.
    policy = ('\n<meta http-equiv="Content-Security-Policy" content="' + CSP + '">'
              '\n<meta http-equiv="x-dns-prefetch-control" content="off">')
    html, edits = re.subn(r"<head(?:\s[^>]*)?>", lambda m: m.group(0) + policy,
                          html, count=1, flags=re.I)
    if edits != 1:
        raise ValueError("Missing <head> element in play/index.html")
    return html.encode("utf-8")


def campaign(root):
    files = {}
    for folder in ("assets", "play"):
        base = root / folder
        if not base.is_dir() or base.is_symlink() or base.is_junction():
            raise ValueError(f"Expected an ordinary directory: {base}")
        for path in base.rglob("*"):
            if path.is_symlink() or path.is_junction() or not path.resolve().is_relative_to(root):
                raise ValueError(f"Linked content is not portable: {path}")
            if path.is_dir() or path.name in ("Thumbs.db", ".DS_Store"):
                continue
            name = path.relative_to(root).as_posix()
            if not re.fullmatch(r"[A-Za-z0-9_/-][A-Za-z0-9_./-]*", name) or ".." in name or len(name) > 510:
                raise ValueError(f"Expected a simple asset path: {name}")
            if path.suffix.lower() not in MIME:
                raise ValueError(f"No local MIME type for {name}")
            files[name] = path.read_bytes()
            if not files[name]:
                raise ValueError(f"Empty asset: {name}")
    for name in ("assets/emblem.png", "play/index.html", "play/game.js", "play/game.css",
                 "play/assets/fleet.bin"):
        if name not in files:
            raise ValueError(f"Required asset is missing from {root}: {name}")
    check_references(files)
    html = files["play/index.html"].decode("utf-8")
    if "solo demo" in html.lower() or "solo browser edition" in html.lower():
        print("WARNING: input still identifies itself as the solo demo. Use only as a test fixture.")
    files["play/index.html"] = prepare_entry(files["play/index.html"])
    raw = bytearray()
    lines = ["static const Asset assets[] = {"]
    for name in sorted(files):
        data = files[name]
        mime = MIME[Path(name).suffix.lower()]
        lines.append(f'    {{"/{name}", "{mime}", {len(raw)}u, {len(data)}u}},')
        raw.extend(data)
    if len(raw) >= 2**31:
        raise ValueError("The Windows memory stream needs a smaller bundle")
    digest = hashlib.sha256(raw)
    lines.extend(["};", f"#define BUNDLE_SIZE {len(raw)}u",
                  f'#define BUNDLE_HEX "{digest.hexdigest()}"',
                  "static const unsigned char bundle_hash[32] = {" +
                  ", ".join(str(x) for x in digest.digest()) + "};"])
    (WORK / "campaign.h").write_text("\n".join(lines) + "\n", encoding="ascii", newline="\n")
    (WORK / "campaign.bin").write_bytes(raw)
    with Image.open(io.BytesIO(files["assets/emblem.png"])) as icon:
        icon.convert("RGBA").save(WORK / "sunskim.ico", sizes=[(s, s) for s in (16, 24, 32, 48, 64, 128, 256)])
    notices = {}
    for name in ("assets/OFL.txt", "play/THREE-LICENSE.txt"):
        data = files.get(name) or (REPO / "docs" / name).read_bytes()
        notices["Licenses/" + Path(name).name] = data
    print(f"{len(files)} game files, {len(raw):,} bytes, SHA-256 {digest.hexdigest()}", flush=True)
    return notices, digest.hexdigest()


def build_linux(linux, *, playtest=False):
    source = "../../../Platforms/Desktop/"
    includes = ["-I../linux/usr/include/" + folder for folder in (
        "webkitgtk-4.1", "gtk-3.0", "libsoup-3.0", "pango-1.0", "gdk-pixbuf-2.0", "atk-1.0")]
    flags = shlex.split(linux("pkg-config", "--cflags", "--libs", "gio-2.0", "cairo", "harfbuzz",
                              capture=True))
    linux("gcc", "-std=gnu11", "-O2", "-Wall", "-Wextra", "-Werror", "-Wformat=2",
          "-Wno-unused-parameter", "-fstack-protector-strong", "-D_FORTIFY_SOURCE=2", "-fPIE",
          "-fvisibility=hidden", "-fcf-protection=full", "-pie", "-s", "-I.", *includes,
          *(["-DSUNSKIM_PLAYTEST=1"] if playtest else []),
          source + "linux.c", source + "campaign.S", "-o", "Sunskim",
          "-Wl,-z,relro,-z,now,-z,noexecstack,--as-needed,--build-id=sha1",
          "-l:libgtk-3.so.0", "-l:libgdk-3.so.0", "-l:libgdk_pixbuf-2.0.so.0", "-ldl", *flags)
    elf = (WORK / "Sunskim").read_bytes()
    if elf[:6] != b"\x7fELF\x02\x01" or struct.unpack_from("<HH", elf, 16) != (3, 62):
        raise ValueError("Expected a 64-bit Linux x86-64 PIE")
    report = linux("readelf", "-W", "-l", "-d", "-V", "Sunskim", capture=True)
    (CHECK / "elf.txt").write_text(report + "\n", encoding="utf-8")
    versions = [tuple(map(int, v.split("."))) for v in re.findall(r"GLIBC_([0-9.]+)", report)]
    if max(versions) > (2, 34) or "RUNPATH" in report or "RPATH" in report:
        raise ValueError("Unexpected Linux runtime requirement. See elf.txt.")
    print("Linux x86-64, glibc " + ".".join(map(str, max(versions))) + " minimum")
    return elf


def newest(base, member):
    candidates = [path for path in base.iterdir() if (path / member).is_file()]
    return max(candidates, key=lambda p: tuple(int(x) for x in p.name.split(".")))


def build_windows(*, playtest=False):
    pf = Path(os.environ["ProgramFiles(x86)"])
    vswhere = pf / "Microsoft Visual Studio/Installer/vswhere.exe"
    vs = run([vswhere, "-latest", "-products", "*", "-requires",
              "Microsoft.VisualStudio.Component.VC.Tools.x86.x64",
              "-property", "installationPath", "-utf8"], capture=True)
    if not vs:
        raise RuntimeError("Install the x64 C++ build tools for Visual Studio 2022 or newer")
    vc = newest(Path(vs) / "VC/Tools/MSVC", "bin/Hostx64/x64/cl.exe")
    sdk = pf / "Windows Kits/10"
    version = newest(sdk / "bin", "x64/rc.exe").name
    bin_dir = vc / "bin/Hostx64/x64"
    env = os.environ.copy()
    env.update({"TEMP": str(WORK), "TMP": str(WORK),
                "INCLUDE": os.pathsep.join(map(str, [vc / "include", WORK, HERE] +
                                 [sdk / "Include" / version / d for d in ("ucrt", "um", "shared", "winrt")])),
                "LIB": os.pathsep.join(map(str, [vc / "lib/x64", sdk / "Lib" / version / "ucrt/x64",
                                                 sdk / "Lib" / version / "um/x64"])),
                "PATH": str(bin_dir) + os.pathsep + env["PATH"]})
    for name in ("CL", "_CL_", "LINK", "_LINK_"):
        env.pop(name, None)
    run([sdk / "bin" / version / "x64/rc.exe", "/nologo", "/fo", "sunskim.res", HERE / "sunskim.rc"], env=env)
    run([bin_dir / "cl.exe", "/nologo", "/c", "/std:c++17", "/utf-8", "/O2", "/MT", "/EHsc",
         "/W4", "/WX", "/guard:cf", "/GS", "/Gy", "/Gw", "/Brepro", "/permissive-",
         *(["/DSUNSKIM_PLAYTEST=1"] if playtest else []),
         "/DUNICODE", "/D_UNICODE", "/D_WIN32_WINNT=0x0A00", "/Fo:windows.obj", HERE / "windows.cpp"],
        env=env)
    run([bin_dir / "link.exe", "/nologo", "/WX", "/OUT:Sunskim.exe", "/SUBSYSTEM:WINDOWS,10.00",
         "/MACHINE:X64", "/MANIFEST:NO", "/DYNAMICBASE", "/NXCOMPAT", "/HIGHENTROPYVA", "/CETCOMPAT",
         "/GUARD:CF", "/OPT:REF,ICF", "/INCREMENTAL:NO", "/Brepro", "windows.obj", "sunskim.res",
         "WebView2LoaderStatic.lib", "user32.lib", "kernel32.lib", "shell32.lib", "shlwapi.lib",
         "ole32.lib", "oleaut32.lib", "gdi32.lib", "advapi32.lib", "version.lib", "bcrypt.lib",
         "uuid.lib"], env=env)
    pe = (WORK / "Sunskim.exe").read_bytes()
    off = struct.unpack_from("<I", pe, 0x3c)[0]
    if (pe[:2] != b"MZ" or pe[off:off+6] != b"PE\0\0\x64\x86" or
            struct.unpack_from("<H", pe, off + 24)[0] != 0x20b or
            struct.unpack_from("<H", pe, off + 24 + 68)[0] != 2):
        raise ValueError("Expected a Windows x64 GUI application")
    report = run([bin_dir / "dumpbin.exe", "/nologo", "/headers", "/dependents", "Sunskim.exe"],
                 env=env, capture=True)
    (CHECK / "pe.txt").write_text(report + "\n", encoding="utf-8")
    if re.search(r"(?:WebView2Loader|MSVCP\d+|VCRUNTIME\d+(?:_\d+)?)\.dll", report, re.I):
        raise ValueError("Detected a nonportable loader/CRT dependency")
    print(f"Windows x64, MSVC {vc.name}, SDK {version}")
    return pe


def package(name, executable, notices, windows):
    prefix = name + "/"
    app = "Sunskim.exe" if windows else "Sunskim"
    readme = HERE / ("Windows.txt" if windows else "Linux.txt")
    files = {app: executable, "README.txt": readme.read_bytes(), **notices}
    path = WORK / (name + (".zip" if windows else ".tar.gz"))
    if windows:
        with zipfile.ZipFile(path, "w") as archive:
            for filename, data in files.items():
                info = zipfile.ZipInfo(prefix + filename, date_time=(2026, 1, 1, 0, 0, 0))
                info.create_system = 3
                info.external_attr = (0o100755 if filename == app else 0o100644) << 16
                archive.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
        with zipfile.ZipFile(path) as archive:
            restored = {item: archive.read(item) for item in archive.namelist()}
    else:
        with path.open("wb") as raw, gzip.GzipFile(filename="", fileobj=raw, mode="wb", mtime=0) as z:
            with tarfile.open(mode="w", fileobj=z, format=tarfile.USTAR_FORMAT) as archive:
                for filename, data in files.items():
                    info = tarfile.TarInfo(prefix + filename)
                    info.size, info.mtime = len(data), EPOCH
                    info.mode = 0o755 if filename == app else 0o644
                    archive.addfile(info, io.BytesIO(data))
        with tarfile.open(path, "r:gz") as archive:
            if archive.getmember(prefix + app).mode != 0o755:
                raise ValueError("Linux execute permission lost in archive")
            restored = {item.name: archive.extractfile(item).read() for item in archive.getmembers()}
    if restored != {prefix + fn: data for fn, data in files.items()} or path.stat().st_size >= LIMIT:
        raise ValueError(f"Invalid archive contents or download too large: {path.name}")
    (CHECK / app).write_bytes(restored[prefix + app])
    return path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("portable_root", type=Path, help="Local assets/ and play/ directory tree")
    parser.add_argument("output_folder", type=Path)
    parser.add_argument("--wsl", default="Ubuntu", help="Local x86-64 WSL distribution")
    args = parser.parse_args()
    root = args.portable_root.resolve(strict=True)
    out = args.output_folder.resolve()
    if any(out.is_relative_to(root / d) for d in ("assets", "play")):
        parser.error("The output folder cannot be inside the assets or play directory")
    for folder in (CACHE, WORK, CHECK, out):
        folder.mkdir(parents=True, exist_ok=True)
    notices, digest = campaign(root)
    linux = Linux(args.wsl)
    ms_notices = prepare_sdks(linux)
    elf, pe = build_linux(linux), build_windows()
    linux_file = package("Sunskim-2.1.1-Linux-x86_64", elf, notices, False)
    windows_file = package("Sunskim-2.1.1-Windows-x64", pe, {**notices, **ms_notices}, True)
    for platform, report in [
        ("Linux", linux("./Sunskim", "--verify", cwd=CHECK, capture=True)),
        ("Windows", run([CHECK / "Sunskim.exe", "--verify"], cwd=CHECK, capture=True)),
    ]:
        if digest not in report:
            raise RuntimeError(f"{platform} verification failed: {report}")
        print(platform, report)
    for source in (linux_file, windows_file):
        dest = out / source.name
        if dest != source:
            temp = dest.with_suffix(dest.suffix + ".partial")
            shutil.copyfile(source, temp)
            if hashlib.sha256(temp.read_bytes()).digest() != hashlib.sha256(source.read_bytes()).digest():
                raise IOError(f"Failed to copy {source.name}")
            temp.replace(dest)
        print(f"{dest}  {dest.stat().st_size:,} bytes  SHA-256 {hashlib.sha256(dest.read_bytes()).hexdigest()}")


if __name__ == "__main__":
    main()
