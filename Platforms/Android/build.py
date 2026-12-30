"""Build or verify the signed offline SUNSKIM Android application."""
import argparse
import hashlib
from html.parser import HTMLParser
import os
from pathlib import Path
import re
import shutil
import struct
import subprocess
import sys
from tempfile import NamedTemporaryFile, TemporaryDirectory
from urllib.parse import urljoin, urlsplit
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile, ZipInfo
from toolchain import CACHE, HERE, LOGS, SIGNING, Toolchain, prepare, sha256

APP = "com.nearbycoder.sunskim"
LAUNCHER = APP + ".GameActivity"
PREFIX = "assets/www/"
EXPECTED = ("play/index.html", "play/game.js", "play/game.css", "play/THREE-LICENSE.txt", "assets/OFL.txt")


def require(ok, message):
    if not ok:
        raise ValueError(message)


class Page(HTMLParser):
    """Reject missing startup resources and remote scripts before signing."""
    def __init__(self):
        super().__init__()
        self.references = set()

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "script":
            require(attributes.get("src"), "Bundle inline JavaScript in play/game.js before packing.")
        if tag in ("script", "img", "source", "video", "audio") and attributes.get("src"):
            self.references.add(attributes["src"])
        if tag == "link" and attributes.get("rel") in ("stylesheet", "preload", "modulepreload", "icon",
                                                        "apple-touch-icon", "manifest"):
            self.references.add(attributes.get("href", ""))


def collect(root):
    files = {}
    for folder in ("assets", "play"):
        path = root / folder
        require(path.is_dir(), f"Expected a portable game root with {folder}/")
        for item in [path, *sorted(path.rglob("*"))]:
            require(not item.is_symlink() and not item.is_junction(), f"Rejecting linked input {item}")
            if item.is_dir():
                continue
            name = item.relative_to(root).as_posix()
            require(item.is_file() and item.stat().st_size, f"Empty or invalid game file {name}")
            files[name] = item
    for name in EXPECTED:
        require(name in files, f"Missing {name}")
    require(any(name.startswith("play/assets/") for name in files), "Missing play/assets/")
    html = files["play/index.html"].read_text(encoding="utf-8")
    page = Page()
    page.feed(html)
    page.close()
    css = files["play/game.css"].read_text(encoding="utf-8")
    page.references.update(re.findall(r"""url\(\s*['"]?([^'")\s]+)""", css, re.IGNORECASE))
    referenced = set()
    for link in sorted(page.references):
        if link.startswith(("data:", "#")):
            continue
        url = urlsplit(link)
        require(not url.scheme and not url.netloc and not link.startswith(("/", "\\")),
                f"Use a local relative resource in the game: {link}")
        name = urlsplit(urljoin("/play/index.html", link)).path.lstrip("/")
        require(name in files, f"Missing game resource {link}")
        referenced.add(name)
    require({"play/game.js", "play/game.css"} <= referenced, "Index must load game.js and game.css.")
    return {PREFIX + name: path for name, path in files.items()}


def put(archive, name, data, method):
    info = ZipInfo(name, (2000, 1, 1, 0, 0, 0))
    info.create_system = 3
    info.external_attr = 0o100644 << 16
    if method == ZIP_STORED:
        # Android's 0xd935 ZIP alignment field. The app contains no native
        # libraries, so every stored entry requires four-byte alignment.
        offset = archive.fp.tell() + 30 + len(name.encode("utf-8"))
        if offset % 4:
            count = -(offset + 6) % 4
            info.extra = struct.pack("<HHH", 0xd935, 2 + count, 4) + bytes(count)
    archive.writestr(info, data, compress_type=method, compresslevel=9)


def assemble(work, payload):
    unsigned = work / "unsigned.apk"
    with ZipFile(unsigned, "x") as result:
        for container in (work / "base.apk", work / "dex.zip"):
            with ZipFile(container) as source:
                for item in sorted(source.infolist(), key=lambda info: info.filename):
                    method = ZIP_STORED if item.filename in ("classes.dex", "resources.arsc") else item.compress_type
                    put(result, item.filename, source.read(item), method)
        for name, path in sorted(payload.items()):
            method = ZIP_DEFLATED if path.suffix.lower() in (".css", ".html", ".js", ".json", ".txt") else ZIP_STORED
            put(result, name, path.read_bytes(), method)
    return unsigned


def check_launcher(dex):
    # Resolve the DEX class definition and its superclass. A string reference
    # alone would also exist if code merely mentioned an absent Activity.
    require(dex.startswith(b"dex\n") and len(dex) >= 112, "Invalid DEX header")
    _, strings, _, types = struct.unpack_from("<4I", dex, 56)
    count, definitions = struct.unpack_from("<2I", dex, 96)

    def descriptor(index):
        string_id, = struct.unpack_from("<I", dex, types + 4 * index)
        start, = struct.unpack_from("<I", dex, strings + 4 * string_id)
        while dex[start] & 128:  # ULEB128 character count before modified UTF-8
            start += 1
        return dex[start + 1:dex.index(b"\0", start + 1)]

    launcher = ("L" + LAUNCHER.replace(".", "/") + ";").encode()
    for i in range(count):
        name, flags, parent = struct.unpack_from("<3I", dex, definitions + 32 * i)
        if descriptor(name) == launcher:
            require(flags & 1 and descriptor(parent) == b"Landroid/app/Activity;",
                    "Launcher must be a public Android Activity")
            return
    raise ValueError("Launch activity missing from DEX")


def inspect_apk(tools, apk, expected):
    badging = tools.run(tools.aapt, "dump", "badging", apk, capture=True)
    for value in (f"package: name='{APP}' versionCode='20102' versionName='2.1.2'",
                  f"launchable-activity: name='{LAUNCHER}'", "application-label:'SUNSKIM'",
                  "minSdkVersion:'26'", "targetSdkVersion:'37'", "uses-gl-es: '0x30000'",
                  "uses-feature: name='android.software.webview'"):
        require(value in badging, f"Unexpected Android package metadata, expected {value}")
    require("uses-permission" not in badging, "Unexpected Android permission")
    tree = tools.run(tools.aapt, "dump", "xmltree", apk, "--file", "AndroidManifest.xml", capture=True)
    for name, value in (("debuggable", "false"), ("allowBackup", "false"), ("usesCleartextTraffic", "false"),
                        ("hardwareAccelerated", "true"), ("exported", "true")):
        require(re.search(rf":{name}\(0x[0-9a-f]+\)={value}\b", tree), f"Unexpected {name}")
    # Keep the scene, controller and in-flight save writes through display changes.
    config = re.search(r":configChanges\(0x[0-9a-f]+\)=(0x[0-9a-f]+)\b", tree)
    require(config and int(config.group(1), 16) == 0x1ff0, "Unexpected display change handling")
    with apk.open("rb") as raw, ZipFile(apk) as package:
        names = set(package.namelist())
        require(len(names) == len(package.infolist()), "Duplicate APK entries")
        require(package.testzip() is None, "APK CRC error")
        for item in package.infolist():
            require(item.filename in ("AndroidManifest.xml", "classes.dex", "resources.arsc")
                    or item.filename.startswith(("res/", PREFIX, "assets/notices/")),
                    f"Unexpected APK entry {item.filename}")
            if item.compress_type == ZIP_STORED:
                raw.seek(item.header_offset + 26)
                lengths = struct.unpack("<HH", raw.read(4))
                require((raw.tell() + sum(lengths)) % 4 == 0, f"Unaligned {item.filename}")
        for name in ("classes.dex", "resources.arsc"):
            require(package.getinfo(name).compress_type == ZIP_STORED, f"Compressed {name}")
        check_launcher(package.read("classes.dex"))
        resources = {name for name in names if name.startswith("assets/")}
        for path in EXPECTED:
            require(PREFIX + path in resources, f"Missing {path} in APK")
        require("assets/notices/NOTICE.txt" in resources, "Missing third-party credits")
        if expected:
            require(resources == set(expected), "The asset list differs from the portable input.")
            for name, original in expected.items():
                with package.open(name) as data:
                    require(hashlib.file_digest(data, "sha256").hexdigest() == sha256(original),
                            f"Packaged file differs from {original}")
    tools.java(tools.host_cp, APP + ".WebPolicyTest", apk)
    print(f"Checked {APP} 2.1.2 (20102), {LAUNCHER}, package contents, alignment and no permissions.",
          flush=True)


def publish(source, output):
    # Only replace an existing artifact after all checks passed.
    output.parent.mkdir(parents=True, exist_ok=True)
    temporary = NamedTemporaryFile(dir=output.parent, suffix=".apk.tmp", delete=False)
    local = Path(temporary.name)
    try:
        with temporary, source.open("rb") as src:
            shutil.copyfileobj(src, temporary)
        require(sha256(source) == sha256(local), "Failed to copy verified APK")
        os.replace(local, output)
    finally:
        local.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, help="Portable root containing assets/ and play/")
    action = parser.add_mutually_exclusive_group(required=True)
    action.add_argument("--output", type=Path, help="Build and sign this APK")
    action.add_argument("--verify", type=Path, help="Check an existing APK without access to the key")
    parser.add_argument("--offline", action="store_true", help="Use only cached, verified tool archives")
    args = parser.parse_args()
    if args.output and not args.input:
        parser.error("--output requires --input")
    payload = {}
    if args.input:
        payload = collect(args.input.resolve(strict=True))
        payload.update({"assets/notices/" + path.name: path for path in (HERE / "notices").glob("*.txt")})
    apk = (args.output or args.verify).resolve()
    require(apk.suffix.lower() == ".apk" and not apk.is_relative_to(SIGNING) and not apk.is_relative_to(CACHE),
            "Pick an .apk file outside the tool cache and signing directory.")
    if args.output:
        require(not apk.is_relative_to(args.input.resolve()), "Output must be outside the game input.")
        require((SIGNING / "sunskim-2.p12").is_file() and (SIGNING / "passphrase.txt").is_file(),
                "Restore the original release key. See Platforms/Android/README.md.")
    else:
        require(apk.is_file(), f"APK not found {apk}")
    prepare(args.offline)
    with TemporaryDirectory(dir=LOGS, prefix="job-") as folder:
        work = Path(folder).resolve()
        require(work.parent == LOGS, "Unexpected work folder")
        tools = Toolchain(work)
        tools.compile_host()
        if args.output:
            tools.compile_app()
            unsigned = assemble(work, payload)
            signed = work / "signed.apk"
            inspect_apk(tools, unsigned, payload)
            tools.sign(unsigned, signed)
            inspect_apk(tools, signed, payload)
            publish(signed, apk)
        else:
            tools.verify(apk)
            inspect_apk(tools, apk, payload)
    print(f"{apk} ({apk.stat().st_size:,} bytes)\nSHA-256 {sha256(apk)}")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        sys.exit(f"Android packaging failed. {error}")
