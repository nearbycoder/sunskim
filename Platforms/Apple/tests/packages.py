"""Offline acceptance and rejection tests for a completed Apple build."""

import datetime
import io
import json
import plistlib
import struct
import sys
import tempfile
import zipfile
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from build import ARCHIVES, GAME_ID, VERSION, check_dependencies, copy_site
from sign_ios import development_entitlements, unpack
from verify import check, verify_archive


def rejected(fn, *args):
    try:
        fn(*args)
    except ValueError:
        return
    raise AssertionError("Invalid input unexpectedly succeeded")


def profiles():
    # Synthetic metadata only. No accounts, certificates or key material.
    bundle = "org.example.game"
    ent = {"application-identifier": "EXAMPLE.org.example.*", "get-task-allow": True,
           "com.apple.developer.team-identifier": "EXAMPLE"}
    profile = {"ProvisionedDevices": ["example"], "Entitlements": ent, "Platform": ["iOS"],
               "ExpirationDate": datetime.datetime(2099, 1, 1), "ApplicationIdentifierPrefix": ["EXAMPLE"]}
    target = development_entitlements(profile, bundle)
    check(target["application-identifier"] == "EXAMPLE." + bundle, "Wrong profile expansion")
    rejected(development_entitlements, profile, "org.example-game")
    rejected(development_entitlements, profile, "org.example.*")
    rejected(development_entitlements, {**profile, "ProvisionedDevices": []}, bundle)
    rejected(development_entitlements, {**profile, "Platform": ["macOS"]}, bundle)
    rejected(development_entitlements, {**profile, "ExpirationDate": datetime.datetime(2000, 1, 1)}, bundle)
    rejected(development_entitlements, {**profile, "Entitlements": {**ent, "get-task-allow": False}}, bundle)
    print("PASS personal signing profile checks")


def packages(site, out):
    report = json.loads((out / "Apple-build.json").read_text(encoding="utf8"))
    with tempfile.TemporaryDirectory(dir=out) as scratch:
        tmp = Path(scratch)
        hashes = copy_site(site, tmp / "snapshot")
        copy = tmp / "snapshot/Site"
        with (copy / "play/game.css").open("a", encoding="utf8") as css:
            css.write("\nbody{background:url('missing.png')}")
        rejected(check_dependencies, copy, hashes)
        with (copy / "play/game.css").open("w", encoding="utf8") as css:
            css.write("body{background:url(https://example.invalid/tracker.png)}")
        rejected(check_dependencies, copy, hashes)
        print("PASS missing and remote resource rejection")
        for os_name, name in ARCHIVES.items():
            path = out / name
            mac = os_name == "macos"
            status = "ad-hoc" if mac else "unsigned"
            result = verify_archive(path, os_name, GAME_ID, VERSION, status, hashes)
            check(result == report["archives"][name], "Build report mismatch")
            with zipfile.ZipFile(path) as archive:
                check(archive.testzip() is None, "Bad archive CRC")
                if mac:
                    icon = Image.open(io.BytesIO(archive.read("SUNSKIM.app/Contents/Resources/Sunskim.icns")))
                    check(icon.size == (1024, 1024), "Incorrect Mac icon")
                else:
                    for suffix, pixels in (("60x60@3x", 180), ("76x76@2x", 152), ("83.5x83.5@2x", 167)):
                        raw = archive.read(f"Payload/SUNSKIM.app/AppIcon{suffix}.png")
                        icon = Image.open(io.BytesIO(raw))
                        check(icon.mode == "RGB" and icon.size == (pixels, pixels), "Incorrect iOS icon")
            print(f"PASS {name}, all {len(hashes)} files and the original icon")
        app = tmp / "unpacked/SUNSKIM.app"
        check(unpack(out / ARCHIVES["ios"], app) == VERSION, "Signing version mismatch")
        check(plistlib.loads((app / "Info.plist").read_bytes())["CFBundleIdentifier"] == GAME_ID, "Wrong ID")
        for bad_path in ("Payload/SUNSKIM.app/../outside.txt", "Payload/SUNSKIM.app/embedded.mobileprovision",
                         "Payload/SUNSKIM.app/Site/../../invalid", "Payload/other.app/Sunskim"):
            broken = tmp / "bad.ipa"
            with zipfile.ZipFile(broken, "w") as dst:
                entry = zipfile.ZipInfo(bad_path)
                entry.external_attr = 0o100644 << 16
                dst.writestr(entry, b"unexpected")
            rejected(unpack, broken, tmp / "unsafe")
        print("PASS unsigned IPA unpack and invalid archive rejection")

        # Alter bytes inside the ZIP while recomputing normal ZIP CRCs. The
        # signature and independent site-file hashes must still catch it.
        for target, part in (("MacOS/Sunskim", -1), ("MacOS/Sunskim", 0), ("MacOS/Sunskim", 1),
                             ("Resources/Controller.js", None), ("Resources/Site/play/game.js", None)):
            bad = tmp / "bad.zip"
            with zipfile.ZipFile(out / ARCHIVES["macos"]) as src, zipfile.ZipFile(bad, "w") as dst:
                for entry in src.infolist():
                    data = bytearray(src.read(entry))
                    if entry.filename == "SUNSKIM.app/Contents/" + target:
                        offset = 0 if part is None else 4096
                        if part is not None and part >= 0:
                            offset += struct.unpack_from(">I", data, 16 + 20*part)[0]
                        data[offset] ^= 1
                    dst.writestr(entry, data, compress_type=zipfile.ZIP_STORED)
            rejected(verify_archive, bad, "macos", GAME_ID, VERSION, "ad-hoc", hashes)
        print("PASS modified universal padding, Intel and ARM code, native script and campaign rejection")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("usage: packages.py SITE OUTPUT_DIRECTORY")
    profiles()
    packages(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve())
