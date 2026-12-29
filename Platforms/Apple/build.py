"""Create and check the two offline SUNSKIM app archives. No network access."""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import plistlib
import re
import shutil
import stat
import sys
import tempfile
import zipfile
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

from PIL import Image, ImageDraw

from sign_ios import sign_development_ipa
from toolchain import HERE, MIN_OS, REPO, compile_game, sign_mac
from verify import verify_archive

GAME_ID = "com.nearbycoder.sunskim"
VERSION = "2.0.2"
ARCHIVES = {"macos": "Sunskim-2.0.2-macOS-universal.zip", "ios": "Sunskim-2.0.2-iOS-unsigned.ipa"}
MIME = {
    ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
    ".json": "application/json", ".txt": "text/plain; charset=utf-8", ".wasm": "application/wasm",
    ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".otf": "font/otf",
    ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".wav": "audio/wav", ".ogg": "audio/ogg",
    ".mp4": "video/mp4", ".webm": "video/webm", ".mov": "video/quicktime",
    ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".png": "image/png",
    ".avif": "image/avif", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".gif": "image/gif",
    ".bin": "application/octet-stream", ".glb": "model/gltf-binary", ".gltf": "model/gltf+json",
}


class Dependencies(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls = set()

    def handle_starttag(self, tag, attrs):
        props = dict(attrs)
        if tag in {"img", "script", "source", "audio", "video"} and props.get("src"):
            self.urls.add(props["src"])
        if tag == "link" and props.get("rel") in {"stylesheet", "preload", "icon", "apple-touch-icon"}:
            self.urls.add(props["href"])
        if tag == "script" and not props.get("src") and props.get("type") not in {
                "application/json", "application/ld+json"}:
            raise ValueError("The app CSP requires executable scripts to be bundled in play/game.js")


def check_dependencies(site: Path, hashes):
    refs = Dependencies()
    refs.feed((site / "play/index.html").read_text(encoding="utf8"))
    css = (site / "play/game.css").read_text(encoding="utf8")
    for match in re.finditer(r'''url\(\s*(?:'([^']*)'|"([^"]*)"|([^)]*))\s*\)''', css, re.I):
        refs.urls.add(next(value.strip() for value in match.groups() if value is not None))
    loaded = set()
    for ref in sorted(refs.urls):
        if ref.startswith(("data:", "#")):
            continue
        url = urlsplit(urljoin("https://game.invalid/play/index.html", ref))
        name = unquote(url.path).lstrip("/")
        if url.scheme != "https" or url.netloc != "game.invalid" or name not in hashes:
            raise ValueError(f"HTML or CSS requires an unavailable offline resource: {ref}")
        loaded.add(name)
    if not {"play/game.js", "play/game.css"} <= loaded:
        raise ValueError("Expected play/index.html to load game.js and game.css")
    if any(k.startswith("assets/Barlow-") for k in hashes) and "assets/OFL.txt" not in hashes:
        raise ValueError("Include assets/OFL.txt with the Barlow fonts")
    if b"THREE-LICENSE.txt" in (site / "play/game.js").read_bytes() and "play/THREE-LICENSE.txt" not in hashes:
        raise ValueError("Include play/THREE-LICENSE.txt with Three.js")


def copy_site(source: Path, dest: Path):
    """Take one immutable snapshot for both app bundles."""
    catalog, hashes, seen = {}, {}, set()
    for tree in ("assets", "play"):
        base = source / tree
        if not base.is_dir() or base.is_symlink() or getattr(base, "is_junction", lambda: False)():
            raise ValueError(f"Expected a real directory: {base}")
        for path in sorted(base.rglob("*")):
            rel = path.relative_to(source).as_posix()
            if (path.is_symlink() or getattr(path, "is_junction", lambda: False)()
                    or not path.resolve().is_relative_to(base)):
                raise ValueError(f"Refusing a link in the game tree: {path}")
            if path.is_dir() or path.name in (".DS_Store", "Thumbs.db", "desktop.ini"):
                continue
            if rel == "assets/sunskim-trailer.mp4":
                continue
            if (not path.is_file() or rel.casefold() in seen or any(x.startswith(".") for x in rel.split("/"))
                    or any(c in rel for c in "\\:\r\n") or path.suffix.lower() not in MIME):
                raise ValueError(f"Unexpected or ambiguous site file: {rel}")
            seen.add(rel.casefold())
            data = path.read_bytes()
            if data.startswith(b"version https://git-lfs.github.com/spec/v1"):
                raise ValueError(f"Unresolved asset pointer: {rel}")
            target = dest / "Site" / rel
            target.parent.mkdir(exist_ok=True, parents=True)
            target.write_bytes(data)
            hashes[rel] = hashlib.sha256(data).hexdigest()
            catalog["/" + rel] = [rel, MIME[path.suffix.lower()]]
    for rel in ("assets/emblem.png", "play/index.html", "play/game.css", "play/game.js", "play/assets/fleet.bin"):
        if rel not in hashes or not (dest / "Site" / rel).stat().st_size:
            raise ValueError(f"Missing or empty required file: {rel}")
    if not any(f.startswith("play/assets/") and f.endswith(".mp3") for f in hashes):
        raise ValueError("Missing game audio in play/assets")
    check_dependencies(dest / "Site", hashes)
    (dest / "Catalog.plist").write_bytes(plistlib.dumps(catalog, fmt=plistlib.FMT_BINARY))
    # Normalize the native adapter only. Site files stay byte-for-byte intact.
    (dest / "Controller.js").write_bytes((HERE / "Controller.js").read_text(encoding="utf8").encode("utf8"))
    return hashes


def icons(resources: Path, platform: str):
    emblem = Image.open(resources / "Site/assets/emblem.png").convert("RGBA")
    emblem = emblem.crop(emblem.getbbox())
    image = Image.new("RGBA", (1024, 1024), (6, 14, 34, 255))
    mac = platform == "macos"
    if mac:
        mask = Image.new("L", image.size)
        ImageDraw.Draw(mask).rounded_rectangle((78, 78, 945, 945), radius=196, fill=255)
        image.putalpha(mask)
    scale = (636 if mac else 752) / max(emblem.size)
    mark = emblem.resize(tuple(round(n * scale) for n in emblem.size), Image.Resampling.LANCZOS)
    image.alpha_composite(mark, ((1024 - mark.width) // 2, (1024 - mark.height) // 2))
    if mac:
        image.save(resources / "Sunskim.icns", format="ICNS")
        return {"CFBundleIconFile": "Sunskim.icns"}
    image = image.convert("RGB")
    for points, scales in ((20, (1, 2, 3)), (29, (1, 2, 3)), (40, (1, 2, 3)), (60, (2, 3)),
                           (76, (1, 2)), (83.5, (2,))):
        for factor in scales:
            suffix = "" if factor == 1 else f"@{factor}x"
            size = round(points * factor)
            icon = resources / f"AppIcon{points}x{points}{suffix}.png"
            image.resize((size, size), Image.Resampling.LANCZOS).save(icon)

    def primary(*sizes):
        return {"CFBundlePrimaryIcon": {"CFBundleIconFiles": [f"AppIcon{n}x{n}" for n in sizes]}}

    return {"CFBundleIcons": primary(20, 29, 40, 60), "CFBundleIcons~ipad": primary(20, 29, 40, 76, 83.5)}


def metadata(platform: str, identifier: str, resources: Path):
    info = {
        "CFBundleDevelopmentRegion": "en", "CFBundleDisplayName": "SUNSKIM",
        "CFBundleName": "SUNSKIM", "CFBundleExecutable": "Sunskim", "CFBundleIdentifier": identifier,
        "CFBundleInfoDictionaryVersion": "6.0", "CFBundlePackageType": "APPL",
        "CFBundleShortVersionString": VERSION, "CFBundleVersion": "202",
        "GCSupportedGameControllers": [{"ProfileName": "ExtendedGamepad"}],
        "UTExportedTypeDeclarations": [{
            "UTTypeIdentifier": GAME_ID + ".save", "UTTypeDescription": "SUNSKIM save",
            "UTTypeConformsTo": ["public.json"],
            "UTTypeTagSpecification": {"public.filename-extension": ["sunskim"]},
        }],
        **icons(resources, platform),
    }
    if platform == "macos":
        info.update({
            "CFBundleSupportedPlatforms": ["MacOSX"], "LSMinimumSystemVersion": MIN_OS[platform],
            "NSPrincipalClass": "NSApplication", "NSHighResolutionCapable": True,
            "LSApplicationCategoryType": "public.app-category.games",
        })
    else:
        orientations = ["UIInterfaceOrientationPortrait", "UIInterfaceOrientationLandscapeLeft",
                        "UIInterfaceOrientationLandscapeRight"]
        info.update({
            "CFBundleSupportedPlatforms": ["iPhoneOS"], "MinimumOSVersion": MIN_OS[platform],
            "LSRequiresIPhoneOS": True, "UIDeviceFamily": [1, 2], "UIRequiredDeviceCapabilities": ["arm64"],
            "UIApplicationSupportsIndirectInputEvents": True, "UILaunchScreen": {},
            "UISupportedInterfaceOrientations": orientations,
            "UISupportedInterfaceOrientations~ipad": orientations + ["UIInterfaceOrientationPortraitUpsideDown"],
            "UIUserInterfaceStyle": "Dark", "UIStatusBarHidden": True,
            "NSMotionUsageDescription": "SUNSKIM can use device orientation for motion controls when you allow it.",
            "UIApplicationSceneManifest": {
                "UIApplicationSupportsMultipleScenes": False,
                "UISceneConfigurations": {"UIWindowSceneSessionRoleApplication": [
                    {"UISceneConfigurationName": "Game", "UISceneDelegateClassName": "SKScene"}]},
            },
        })
    return info


def archive(output: Path, tree: Path, executable: Path):
    with zipfile.ZipFile(output, "w") as result:
        for file in sorted(tree.rglob("*")):
            if not file.is_file():
                continue
            info = zipfile.ZipInfo(file.relative_to(tree).as_posix(), (2026, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = (stat.S_IFREG | (0o755 if file == executable else 0o644)) << 16
            result.writestr(info, file.read_bytes(), compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)


def build(args):
    out = args.output.resolve()
    source = args.site.resolve(strict=True)
    if any(out.is_relative_to(source / directory) for directory in ("play", "assets")):
        raise ValueError("Output must be outside the game asset trees")
    out.mkdir(exist_ok=True, parents=True)
    with tempfile.TemporaryDirectory(prefix=".build-", dir=out) as tmp:
        work = Path(tmp)
        snapshot = work / "snapshot"
        hashes = copy_site(source, snapshot)
        report = {"version": VERSION, "toolchain": "Xcode" if args.xcode else "LLVM",
                  "siteFiles": len(hashes), "siteSHA256": hashlib.sha256(
                      json.dumps(hashes, sort_keys=True, separators=(",", ":")).encode()).hexdigest(),
                  "archives": {}}
        for platform, name in ARCHIVES.items():
            if args.platform not in ("both", platform):
                continue
            mac = platform == "macos"
            ident = GAME_ID if mac else args.ios_id
            tree = work / platform
            app = tree / ("SUNSKIM.app" if mac else "Payload/SUNSKIM.app")
            contents = app / "Contents" if mac else app
            resources = contents / "Resources" if mac else contents
            binary = contents / "MacOS/Sunskim" if mac else app / "Sunskim"
            shutil.copytree(snapshot, resources)
            (contents / "Info.plist").write_bytes(plistlib.dumps(metadata(platform, ident, resources)))
            compile_game(work, platform, binary, xcode=args.xcode, llvm=args.llvm.resolve())
            status = "unsigned"
            if mac:
                sign_mac(work, app, xcode=args.xcode, identity=args.mac_identity, rcodesign=args.rcodesign)
                status = "ad-hoc" if args.mac_identity == "-" else "identity"
            elif args.profile:
                sign_development_ipa(work, app, args.profile, args.ios_identity, ident)
                name = "Sunskim-2.0.2-iOS-development.ipa"
                status = "development"
            output = work / name
            archive(output, tree, binary)
            report["archives"][name] = verify_archive(output, platform, ident, VERSION, status, hashes)
        report_file = work / "Apple-build.json"
        report_file.write_bytes((json.dumps(report, indent=2, sort_keys=True) + "\n").encode())
        # Don't replace either previous download if compilation or verification fails.
        for name in [*report["archives"], report_file.name]:
            os.replace(work / name, out / name)
            print(out / name)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("site", type=Path, help="portable root containing play/ and assets/")
    p.add_argument("--output", type=Path, default=REPO / "BuildLogs/AppleV2/dist")
    p.add_argument("--platform", choices=("both", "macos", "ios"), default="both")
    p.add_argument("--llvm", type=Path, default=REPO / "Tools/LLVM/bin")
    p.add_argument("--rcodesign", type=lambda value: Path(value).resolve())
    p.add_argument("--xcode", action="store_true", help="compile and sign with Xcode tools on a Mac")
    p.add_argument("--mac-identity", default="-", help="Mac signing identity, default ad hoc")
    p.add_argument("--ios-identity", help="Apple Development signing identity in the Mac keychain")
    p.add_argument("--profile", type=lambda value: Path(value).resolve(), help="iOS development .mobileprovision")
    p.add_argument("--ios-id", default=GAME_ID, help="bundle ID covered by the personal profile")
    args = p.parse_args()
    if args.xcode and sys.platform != "darwin":
        p.error("--xcode requires macOS")
    if not args.xcode and (args.mac_identity != "-" or args.profile or args.ios_identity):
        p.error("personal signing requires --xcode")
    if bool(args.profile) != bool(args.ios_identity) or args.ios_identity == "-":
        p.error("pass both --profile and a real --ios-identity for personal signing")
    if args.ios_id != GAME_ID and not args.profile:
        p.error("--ios-id requires a development profile")
    if not re.fullmatch(r"[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+", args.ios_id):
        p.error("invalid bundle ID")
    build(args)


if __name__ == "__main__":
    main()
