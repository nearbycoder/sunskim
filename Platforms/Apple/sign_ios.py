"""Sign a downloaded SUNSKIM device IPA on a Mac with an existing development profile.

This file can be used on its own. It only needs Python 3 and Apple's local
security, codesign and ditto tools. No account credentials are collected.
"""

from __future__ import annotations

import argparse
import datetime
import hashlib
import os
import plistlib
import re
import shutil
import stat
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path


def development_entitlements(provision, identifier):
    entitlements = provision["Entitlements"]
    now = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)
    if (not provision.get("ProvisionedDevices") or not entitlements.get("get-task-allow")
            or "iOS" not in provision.get("Platform", []) or provision["ExpirationDate"] <= now):
        raise ValueError("Use a valid, unexpired iOS development profile with registered devices")
    if not re.fullmatch(r"[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+", identifier):
        raise ValueError("Invalid bundle identifier")
    app_id = provision["ApplicationIdentifierPrefix"][0] + "." + identifier
    allowed = entitlements["application-identifier"]
    if allowed != app_id and not (allowed.endswith("*") and app_id.startswith(allowed[:-1])):
        raise ValueError("Profile does not cover this bundle ID. Pass the matching --ios-id.")
    return {"application-identifier": app_id, "get-task-allow": True,
            "com.apple.developer.team-identifier": entitlements["com.apple.developer.team-identifier"]}


def sign_development_ipa(work: Path, app: Path, profile: Path, identity: str, identifier: str):
    if sys.platform != "darwin" or not identity or identity == "-":
        raise ValueError("Select an Apple Development keychain identity on macOS")
    profile = profile.resolve(strict=True)
    raw = subprocess.check_output(["/usr/bin/security", "cms", "-D", "-i", profile], cwd=work)
    provision = plistlib.loads(raw)
    ent = development_entitlements(provision, identifier)
    path = work / "development.plist"
    path.write_bytes(plistlib.dumps(ent))
    info = app / "Info.plist"
    metadata = plistlib.loads(info.read_bytes())
    metadata["CFBundleIdentifier"] = identifier
    info.write_bytes(plistlib.dumps(metadata))
    shutil.copyfile(profile, app / "embedded.mobileprovision")
    sign = "/usr/bin/codesign"
    subprocess.run([sign, "--force", "--timestamp=none", "--sign", identity, "--entitlements",
                    path, "--generate-entitlement-der", app], cwd=work, check=True)
    subprocess.run([sign, "--verify", "--strict", "--verbose=2", app], cwd=work, check=True)
    # The signing certificate, unlike its private key, is public. Check that
    # this device provisioning profile actually authorizes the selected one.
    subprocess.run([sign, "--display", "--extract-certificates", app], cwd=work, check=True)
    if (work / "codesign0").read_bytes() not in provision["DeveloperCertificates"]:
        raise ValueError("The profile does not include the selected development certificate")


def unpack(ipa: Path, app: Path):
    prefix = "Payload/SUNSKIM.app/"
    allowed = {"Info.plist", "Catalog.plist", "Sunskim", "Controller.js"}
    seen = set()
    with zipfile.ZipFile(ipa) as archive:
        if sum(item.file_size for item in archive.infolist()) > 128*1024*1024:
            raise ValueError("The uncompressed IPA exceeds the SUNSKIM package size limit")
        for item in archive.infolist():
            rel = item.filename.removeprefix(prefix)
            if (not item.filename.startswith(prefix) or not stat.S_ISREG(item.external_attr >> 16)
                    or rel.casefold() in seen or "\\" in rel or ":" in rel
                    or any(not p or p.startswith(".") for p in rel.split("/"))
                    or not (rel in allowed or rel.startswith(("Site/assets/", "Site/play/"))
                            or re.fullmatch(r"AppIcon[\d.x@]+\.png", rel))):
                raise ValueError(f"Unexpected file in the unsigned IPA: {item.filename}")
            seen.add(rel.casefold())
            target = app / rel
            target.parent.mkdir(exist_ok=True, parents=True)
            with archive.open(item) as source, target.open("xb") as output:
                shutil.copyfileobj(source, output)
            target.chmod(0o755 if rel == "Sunskim" else 0o644)
    info = plistlib.loads((app / "Info.plist").read_bytes())
    if (info.get("CFBundleIdentifier") != "com.nearbycoder.sunskim"
            or info.get("CFBundleExecutable") != "Sunskim"
            or info.get("CFBundleShortVersionString") not in ("2.0.0", "2.0.1", "2.0.2", "2.1.0", "2.1.1", "2.1.2", "2.1.3")
            or info.get("CFBundleSupportedPlatforms") != ["iPhoneOS"]
            or not (app / "Site/play/index.html").is_file()):
        raise ValueError("Expected an unsigned SUNSKIM iPhone/iPad package")
    return info["CFBundleShortVersionString"]


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("ipa", type=Path)
    p.add_argument("--profile", type=Path, required=True, help="development .mobileprovision")
    p.add_argument("--ios-identity", required=True, help="Apple Development identity in your Mac keychain")
    p.add_argument("--ios-id", default="com.nearbycoder.sunskim", help="ID covered by the profile")
    p.add_argument("--sha256", help="expected SHA-256 of the original download")
    p.add_argument("--output", type=Path, help="Development IPA destination")
    args = p.parse_args()
    if sys.platform != "darwin":
        p.error("development signing requires a Mac")
    if args.sha256 and args.sha256.lower() != hashlib.sha256(args.ipa.read_bytes()).hexdigest():
        p.error("SHA-256 does not match the expected download")
    destination = args.output.resolve().parent if args.output else Path.cwd()
    destination.mkdir(exist_ok=True, parents=True)
    with tempfile.TemporaryDirectory(dir=destination) as tmp:
        work = Path(tmp)
        app = work / "Payload/SUNSKIM.app"
        version = unpack(args.ipa, app)
        output = args.output.resolve() if args.output else destination / f"Sunskim-{version}-iOS-development.ipa"
        if output.resolve() == args.ipa.resolve():
            p.error("keep the original unsigned IPA separate")
        sign_development_ipa(work, app, args.profile, args.ios_identity, args.ios_id)
        signed = work / "signed.ipa"
        subprocess.run(["/usr/bin/ditto", "-c", "-k", "--norsrc", "--keepParent", app.parent, signed],
                       cwd=work, check=True)
        os.replace(signed, output)
    print(f"Development IPA for the devices in your profile: {output}")


if __name__ == "__main__":
    main()
