"""Read the *finished* downloads back and verify their contents on any host.

These checks establish file integrity and ABI metadata. They do not perform
Gatekeeper assessment, certificate trust evaluation, or an Apple-device run.
"""

from __future__ import annotations

import hashlib
import plistlib
import struct
import zipfile
from pathlib import Path
from uuid import UUID

from toolchain import ARCHES, MAC_SANDBOX, MIN_OS


def check(condition, message):
    if not condition:
        raise ValueError(message)


def cstring(data, start):
    return data[start:data.index(b"\0", start)].decode("utf8")


def signed_pages(data, offset, size, identifier, ad_hoc, info, seal, platform):
    """Validate the SHA-256 CodeDirectory, including special slots."""
    blob = data[offset:offset+size]
    magic, total, count = struct.unpack_from(">3I", blob)
    check(magic == 0xFADE0CC0 and total <= len(blob) and offset + size == len(data),
          "Malformed embedded signature")
    slots = {1: info, 3: seal}
    for i in range(count):
        key, start = struct.unpack_from(">II", blob, 12+8*i)
        length = struct.unpack_from(">I", blob, start+4)[0]
        check(length >= 8 and start + length <= total and key not in slots, "Invalid signature slot")
        slots[key] = blob[start:start+length]
    cd = slots[0]
    (magic, _, version, flags, hashes, ident, special, pages, limit,
     width, algorithm, _, page_bits) = struct.unpack_from(">9I4B", cd)
    check(magic == 0xFADE0C02 and version >= 0x20200, "Invalid CodeDirectory")
    check(cstring(cd, ident) == identifier and bool(flags & 2) == ad_hoc, "Wrong signature identity or flags")
    check((len(slots.get(0x10000, b"")) <= 8) == ad_hoc, "Unexpected certificate signature")
    if platform == "macos":
        check(special >= 7 and 5 in slots and 7 in slots, "Missing XML or DER sandbox entitlements")
        check(plistlib.loads(slots[5][8:].rstrip(b"\0")) == MAC_SANDBOX, "Unexpected sandbox permissions")
    check((width, algorithm) == (32, 2) and 12 <= page_bits <= 16, "Expected SHA-256 page hashes")
    page = 1 << page_bits
    check(limit == offset and pages == (limit + page - 1) // page, "Wrong code coverage")
    check(special >= 3 and hashes >= width * special and hashes + width * pages <= len(cd),
          "Incomplete signature hash table")
    for i in range(-special, pages):
        pos = hashes + width * i
        contents = slots.get(-i) if i < 0 else data[i*page:min(limit, (i+1)*page)]
        expected = bytes(width) if contents is None else hashlib.sha256(contents).digest()
        check(cd[pos:pos+width] == expected, f"CodeDirectory hash mismatch in slot {i}")
    return {"codePagesVerified": pages, "specialSlotsVerified": special,
            "codeDirectorySHA256": hashlib.sha256(cd).hexdigest()}


def macho(data, platform, arch, identifier, status, info, seal):
    magic, cpu, _, kind, ncmd, size, flags, _ = struct.unpack_from("<8I", data)
    check(magic == 0xFEEDFACF and kind == 2, "Expected a 64-bit Mach-O executable")
    check(cpu == {"x86_64": 0x01000007, "arm64": 0x0100000C}[arch], "Wrong CPU")
    check(flags & 0x200085 == 0x200085, "Expected PIE, dyld, two-level namespace and resolved imports")
    cmds = {}
    start = 32
    for _ in range(ncmd):
        tag, length = struct.unpack_from("<II", data, start)
        check(length >= 8 and length % 8 == 0 and start + length <= 32 + size, "Bad Mach-O load command")
        cmds.setdefault(tag, []).append(data[start:start+length])
        start += length
    check(start == 32 + size, "Wrong Mach-O load command size")
    os_id, minimum, sdk = struct.unpack_from("<3I", cmds[0x32][0], 8)
    expected_min = int(MIN_OS[platform].split(".")[0]) << 16
    check(os_id == (1 if platform == "macos" else 2) and minimum == expected_min and sdk >= minimum,
          "Wrong platform or minimum OS")
    check(cstring(cmds[0xE][0], 12) == "/usr/lib/dyld", "Unexpected dynamic loader")
    if 0x2C in cmds:
        check(struct.unpack_from("<I", cmds[0x2C][0], 16)[0] == 0, "Unexpected encryption marker")
    libraries = [cstring(cmd, 24) for t in (0xC, 0x80000018) for cmd in cmds.get(t, [])]
    check(all(lib.startswith(("/usr/lib/", "/System/Library/Frameworks/")) for lib in libraries),
          "Unexpected non-system library")
    check({"AppKit" if platform == "macos" else "UIKit", "WebKit", "Foundation", "GameController",
           "libSystem.B.dylib", "libobjc.A.dylib"} <= {s.rsplit("/", 1)[-1] for s in libraries},
          "Missing Apple framework")
    entry = struct.unpack_from("<Q", cmds[0x80000028][0], 8)[0]
    text = next(s for s in cmds[0x19] if cstring(s, 8) == "__TEXT")
    base, _, file_offset, file_size, _, prot, sections = struct.unpack_from("<4Q3I", text, 24)
    check(file_offset == 0 and file_size <= len(data) and prot == 5, "Invalid executable segment")
    code = next(pos for pos in range(72, 72 + sections * 80, 80) if cstring(text, pos) == "__text")
    addr, code_size = struct.unpack_from("<2Q", text, code + 32)
    check(addr <= base + entry < addr + code_size, "Entry point outside __text")
    sym, count, strings, _ = struct.unpack_from("<4I", cmds[2][0], 8)
    names, imports = {}, set()
    for i in range(count):
        pos, typ, _, desc, value = struct.unpack_from("<IBBHQ", data, sym + 16*i)
        name = cstring(data, strings + pos)
        if typ & 0xE == 0 and typ & 1:
            check(0 < desc >> 8 <= len(libraries), f"Unbound symbol {name}")
            imports.add(name)
        else:
            names[name] = value
    check(names.get("_main") == entry + base, "LC_MAIN does not point at _main")
    check("_OBJC_CLASS_$_WKWebView" in imports and "_OBJC_CLASS_$_GCController" in imports,
          "Missing WebKit or controller code")
    if platform == "ios":
        check("_UIApplicationMain" in imports and "_OBJC_CLASS_$_SKScene" in names, "Missing UIKit scene")
    else:
        check("_OBJC_CLASS_$_NSApplication" in imports, "Missing AppKit startup")
    check((0x1D in cmds) == (status != "unsigned"), "Unexpected signature status")
    report = {"arch": arch, "platform": platform, "minimumOS": MIN_OS[platform],
              "uuid": str(UUID(bytes=cmds[0x1B][0][8:24])), "entry": hex(base + entry),
              "libraries": libraries, "boundImports": len(imports)}
    if 0x1D in cmds:
        offset, length = struct.unpack_from("<II", cmds[0x1D][0], 8)
        report.update(signed_pages(data, offset, length, identifier, status == "ad-hoc", info, seal, platform))
    return report


def slices(binary, platform):
    if platform == "ios":
        yield "arm64", binary
        return
    magic, count = struct.unpack_from(">II", binary)
    check(magic == 0xCAFEBABE and count == 2, "Expected two universal Mac slices")
    seen = set()
    end = 8 + count * 20
    for i in range(count):
        cpu, subtype, start, size, alignment = struct.unpack_from(">5I", binary, 8 + i*20)
        check(start + size <= len(binary) and 12 <= alignment <= 20 and not start % (1 << alignment),
              "Invalid universal alignment or length")
        check(struct.unpack_from("<II", binary, start + 4) == (cpu, subtype), "Fat header CPU mismatch")
        check(start >= end and not any(binary[end:start]), "Overlapping slices or nonzero universal padding")
        end = start + size
        arch = {0x01000007: "x86_64", 0x0100000C: "arm64"}[cpu]
        check(arch != "arm64" or alignment >= 14, "Unaligned Apple silicon slice")
        seen.add(arch)
        yield arch, binary[start:start+size]
    check(seen == set(ARCHES[platform]) and end == len(binary), "Missing architecture or trailing data")


def verify_archive(path: Path, platform: str, identifier: str, version: str, status: str, hashes: dict):
    mac = platform == "macos"
    prefix = "SUNSKIM.app/Contents/" if mac else "Payload/SUNSKIM.app/"
    resources = "Resources/" if mac else ""
    exe = "MacOS/Sunskim" if mac else "Sunskim"
    with zipfile.ZipFile(path) as archive:
        names = archive.namelist()
        check(len(names) == len(set(names)) and all(n.startswith(prefix) for n in names), "Invalid app layout")
        files = {n[len(prefix):]: archive.read(n) for n in names}
        check(all(mode.external_attr >> 16 == (0o100755 if mode.filename == prefix+exe else 0o100644)
                  for mode in archive.infolist()), "Wrong archive POSIX permissions")
    info = plistlib.loads(files["Info.plist"])
    check(info["CFBundleExecutable"] == "Sunskim" and info["CFBundleIdentifier"] == identifier
          and info["CFBundleShortVersionString"] == version, "Incorrect Info.plist")
    check(info["LSMinimumSystemVersion" if mac else "MinimumOSVersion"] == MIN_OS[platform],
          "Minimum system version mismatch")
    if not mac:
        check(info["UIDeviceFamily"] == [1, 2] and info["CFBundleSupportedPlatforms"] == ["iPhoneOS"],
              "Expected iPhone and iPad device app")
        check(("embedded.mobileprovision" in files) == (status == "development"), "Unexpected profile")
    catalog = plistlib.loads(files[resources + "Catalog.plist"])
    site = resources + "Site/"
    bundled = {name[len(site):]: hashlib.sha256(value).hexdigest()
               for name, value in files.items() if name.startswith(site)}
    check(bundled == hashes, "Packaged files differ from the portable root")
    check(len(catalog) == len(hashes) and all(catalog["/"+p][0] == p
          for p in hashes), "URL catalog differs from site files")
    check(catalog["/play/assets/fleet.bin"][1] == "application/octet-stream"
          and all(v[1] == "audio/mpeg" for k, v in catalog.items() if k.endswith(".mp3")),
          "Incorrect data or audio MIME type")
    seal = files.get("_CodeSignature/CodeResources")
    check(bool(seal) == (status != "unsigned"), "Wrong resource signature status")
    if seal:
        records = plistlib.loads(seal)["files2"]
        for name, value in files.items():
            if name in ("Info.plist", exe, "embedded.mobileprovision") or name.startswith("_CodeSignature/"):
                continue
            check(records[name]["hash2"] == hashlib.sha256(value).digest(), f"Resource seal mismatch: {name}")
    parts = [macho(data, platform, arch, identifier, status, files["Info.plist"], seal)
             for arch, data in slices(files[exe], platform)]
    return {"bytes": path.stat().st_size, "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
            "bundleID": identifier, "signature": status, "slices": parts,
            "sealedFiles": len(records) if seal else 0}
