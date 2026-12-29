"""Compile Sunskim.m for Darwin using either Xcode or an SDK-free LLVM toolchain."""

from __future__ import annotations

import os
import plistlib
import shutil
import struct
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
MIN_OS = {"macos": "14.0", "ios": "17.0"}
ARCHES = {"macos": ("x86_64", "arm64"), "ios": ("arm64",)}
WARNINGS = ["-Wall", "-Wextra", "-Werror", "-Wno-unused-parameter"]
MAC_SANDBOX = {
    "com.apple.security.app-sandbox": True,
    "com.apple.security.files.user-selected.read-write": True,
}

# Only public SDK and runtime symbols used by Sunskim.m. No system code is
# included. ld64 rejects new imports until their owner has been identified.
FRAMEWORKS = {
    "AppKit": ("C", "NSAlert NSApplication NSMenu NSMenuItem NSOpenPanel NSSavePanel NSScreen NSWindow NSWorkspace"),
    "UIKit": ("", "UIApplication UIColor UIDocumentPickerViewController UIResponder UIViewController UIWindow"),
    "CoreFoundation": ("A", ""),
    "Foundation": ("C", "NSArray NSBundle NSData NSDictionary NSFileManager NSHTTPURLResponse "
                        "NSJSONSerialization NSMutableDictionary NSMutableSet NSNumber "
                        "NSPropertyListSerialization NSString NSTimer NSURL NSURLComponents NSURLRequest NSUUID"),
    "GameController": ("A", "GCController"),
    "UniformTypeIdentifiers": ("A", "UTType"),
    "WebKit": ("A", "WKUserScript WKWebView WKWebViewConfiguration WKWebsiteDataStore"),
}
SYMBOLS = {
    "libSystem": "dyld_stub_binder __NSConcreteStackBlock __Block_object_assign __Block_object_dispose "
                 "___stack_chk_fail ___stack_chk_guard "
                 "_memset _memcpy _memmove _memcmp _strlen",
    "libobjc": "__objc_empty_cache _objc_alloc _objc_alloc_init _objc_autoreleasePoolPop "
               "_objc_autoreleasePoolPush _objc_autoreleaseReturnValue _objc_destroyWeak "
               "_objc_getProperty _objc_loadWeakRetained _objc_msgSend _objc_msgSend_stret "
               "_objc_release _objc_retain _objc_retainAutoreleasedReturnValue "
               "_objc_setProperty_atomic _objc_setProperty_atomic_copy _objc_setProperty_nonatomic "
               "_objc_setProperty_nonatomic_copy _objc_storeStrong "
               "_objc_storeWeak _objc_unsafeClaimAutoreleasedReturnValue",
    "CoreFoundation": "___CFConstantStringClassReference",
    "Foundation": "_NSFileTypeRegular _NSStringFromClass _NSTemporaryDirectory",
    "UIKit": "_UIApplicationMain",
}


def run(args, work: Path, *, capture=False):
    # Everything transient, including the compiler's temporary files, stays
    # in the private build directory. Never read rcodesign profiles or keys.
    env = {k: v for k, v in os.environ.items() if not k.upper().startswith("RCODESIGN_")}
    env.update(TMP=str(work), TEMP=str(work), TMPDIR=str(work))
    return subprocess.run([str(a) for a in args], cwd=work, env=env, check=True,
                          stdout=subprocess.PIPE if capture else None).stdout


def frameworks(platform):
    exclude = {"AppKit", "UniformTypeIdentifiers"} if platform == "ios" else {"UIKit"}
    return [f for f in FRAMEWORKS if f not in exclude]


def stubs(work: Path, platform: str, arch: str):
    """Make link-only text stubs, one per public library, for this target."""
    target = f"{arch}-{platform}"
    libs = {"libSystem": "/usr/lib/libSystem.B.dylib", "libobjc": "/usr/lib/libobjc.A.dylib"}
    for name in frameworks(platform):
        version = FRAMEWORKS[name][0]
        sub = f"Versions/{version}/" if platform == "macos" else ""
        libs[name] = f"/System/Library/Frameworks/{name}.framework/{sub}{name}"
    for name, install in libs.items():
        classes = "NSObject" if name == "libobjc" else FRAMEWORKS.get(name, ("", ""))[1]
        symbols = SYMBOLS.get(name, "").split()
        for cls in classes.split():
            symbols += [f"_OBJC_CLASS_$_{cls}", f"_OBJC_METACLASS_$_{cls}"]
        file = work / f"{name}.tbd"
        file.write_text(
            "--- !tapi-tbd\ntbd-version: 4\n"
            f"targets: [ {target} ]\ninstall-name: '{install}'\n"
            f"exports:\n  - targets: [ {target} ]\n    symbols: [ {', '.join(symbols)} ]\n...\n",
            encoding="ascii")
        yield file


def universal(slices: list[bytes]):
    """Write a big-endian fat header. Both slices start on 16 KiB boundaries."""
    result = bytearray(struct.pack(">II", 0xCAFEBABE, len(slices)) + bytes(len(slices) * 20))
    for i, data in enumerate(slices):
        if data[:4] != b"\xcf\xfa\xed\xfe":
            raise ValueError("Expected a thin 64-bit Mach-O")
        cpu, subtype = struct.unpack_from("<II", data, 4)
        result += bytes(-len(result) % 16384)
        struct.pack_into(">IIIII", result, 8 + 20*i, cpu, subtype, len(result), len(data), 14)
        result += data
    return result


def compile_game(work: Path, platform: str, output: Path, *, xcode: bool, llvm: Path):
    version = MIN_OS[platform]
    slices = []
    for arch in ARCHES[platform]:
        target = f"{arch}-apple-{platform}{version}"
        print(f"Compiling {target}", flush=True)
        part = work / target
        part.mkdir()
        exe = part / "Sunskim"
        flags = ["-target", target, "-Os", "-fblocks", "-fobjc-arc", "-fstack-protector-strong",
                 f"-DSK_IOS={int(platform == 'ios')}", *WARNINGS, HERE / "Sunskim.m"]
        if xcode:
            sdk = "iphoneos" if platform == "ios" else "macosx"
            root = run(["xcrun", "--sdk", sdk, "--show-sdk-path"], part, capture=True).decode().strip()
            fw = [word for f in frameworks(platform) for word in ("-framework", f)]
            run(["xcrun", "--sdk", sdk, "clang", "-isysroot", root, *flags, *fw,
                 "-Wl,-no_adhoc_codesign", "-o", exe], part)
        else:
            suffix = ".exe" if os.name == "nt" else ""
            obj = part / "Sunskim.o"
            run([llvm / ("clang" + suffix), *flags, "-c", "-nostdinc", "-DSK_PORTABLE=1",
                 "-o", obj], part)
            run([llvm / ("ld64.lld" + suffix), "-arch", arch, "-platform_version", platform,
                 version, version, "-e", "_main", "-Z", "-pie", "-fixup_chains",
                 "-reproducible", "-fatal_warnings", "-no_adhoc_codesign",
                 obj, *stubs(part, platform, arch), "-o", exe], part)
        slices.append(exe.read_bytes())
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_bytes(universal(slices) if len(slices) == 2 else slices[0])
    output.chmod(0o755)


def sign_mac(work: Path, app: Path, *, xcode: bool, identity: str, rcodesign: Path | None):
    # The scheme handler serves only the signed bundle. External links open
    # in the system browser. Neither path needs a networking entitlement.
    entitlements = "Mac.entitlements"
    (work / entitlements).write_bytes(plistlib.dumps(MAC_SANDBOX))
    if xcode:
        run(["codesign", "--force", "--timestamp=none", "--sign", identity,
             "--entitlements", entitlements, "--generate-entitlement-der", app], work)
        run(["codesign", "--verify", "--strict", "--verbose=2", app], work)
    else:
        if not rcodesign:
            local = REPO / "Tools/AppleV2/bin/rcodesign.exe"
            rcodesign = local if local.is_file() else shutil.which("rcodesign")
        if not rcodesign:
            raise RuntimeError("Install apple-codesign 0.29.0 or pass --rcodesign PATH")
        run([rcodesign, "--config-file", "/dev/null", "sign", "--timestamp-url", "none",
             "--digest", "sha256", "--entitlements-xml-file", entitlements, app], work)
