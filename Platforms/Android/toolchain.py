"""Isolated, checksum-pinned build tools for 64-bit Windows. No SDK installer."""
from concurrent.futures import ThreadPoolExecutor
from hashlib import file_digest
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
from urllib.request import Request, urlopen
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CACHE = ROOT / "Tools/AndroidV2"
LOGS = ROOT / "BuildLogs/AndroidV2"
SIGNING = LOGS / "Signing"
PIN = HERE / "release-cert.sha256"
MAVEN = "https://dl.google.com/dl/android/maven2/com/android/tools/"
TOOLS = {
    "temurin.zip": (
        "https://github.com/adoptium/temurin21-binaries/releases/download/jdk-21.0.13.1%2B2/"
        "OpenJDK21U-jdk_x64_windows_hotspot_21.0.13.1_2.zip",
        "bbebea1469996b276683c9299c227b294f85c847039c82633218186a4ad4fbf2"),
    "android-all.jar": (
        "https://repo.maven.apache.org/maven2/org/robolectric/android-all/"
        "17-robolectric-16653203/android-all-17-robolectric-16653203.jar",
        "60f983b8bf180fa0790596c22a130c79ecf18b6d991b719de23100d4d6ff61a1"),
    "aapt2.jar": (
        MAVEN + "build/aapt2/9.5.3-16666295/aapt2-9.5.3-16666295-windows.jar",
        "0cca28660dd8f8ac75c28023c14e929392e6d094ddac1564945d6ceca8fc6df8"),
    "r8.jar": (
        MAVEN + "r8/9.5.39/r8-9.5.39.jar",
        "8cc4501c8d0809a790c794675349ca882abf349244b236564cf5e8238a5dd032"),
    "apksig.jar": (
        MAVEN + "build/apksig/9.5.3/apksig-9.5.3.jar",
        "7ae2e5980c77d853e3513074ee7c822bbdcdcde1668889d17faa7fe8bc8aa821"),
}


def sha256(path):
    with path.open("rb") as stream:
        return file_digest(stream, "sha256").hexdigest()


def download(name, offline):
    url, expected = TOOLS[name]
    path = CACHE / name
    if path.is_file():
        if sha256(path) != expected:
            raise ValueError(f"Refusing changed tool. Clear {path} and retry.")
        return
    if offline:
        raise FileNotFoundError(f"Missing cached tool {path}")
    print("Fetching", name, flush=True)
    temporary = tempfile.NamedTemporaryFile(dir=CACHE, suffix=".download", delete=False)
    partial = Path(temporary.name)
    try:
        request = Request(url, headers={"User-Agent": "sunskim-build/2.0"})
        with temporary, urlopen(request, timeout=180) as source:
            if not source.geturl().startswith("https://"):
                raise ValueError("Refusing an insecure download")
            shutil.copyfileobj(source, temporary, 1024 * 1024)
        if sha256(partial) != expected:
            raise ValueError(f"Incorrect download checksum for {name}")
        partial.replace(path)
    finally:
        partial.unlink(missing_ok=True)


def prepare(offline):
    if os.name != "nt" or os.environ.get("PROCESSOR_ARCHITECTURE", "").lower() != "amd64":
        raise OSError("This packager requires x64 Windows.")
    for path in (CACHE.parent, CACHE, LOGS.parent, LOGS):
        if path.is_symlink() or path.is_junction():
            raise ValueError(f"Build folders must be local directories. Check {path}")
        path.mkdir(exist_ok=True)
    with ThreadPoolExecutor(max_workers=5) as pool:
        list(pool.map(lambda name: download(name, offline), TOOLS))


class Toolchain:
    def __init__(self, work):
        self.work = work
        # Execute freshly extracted tools, never mutable executables from PATH.
        with ZipFile(CACHE / "temurin.zip") as jdk:
            jdk.extractall(work)
        with ZipFile(CACHE / "aapt2.jar") as aapt:
            aapt.extract("aapt2.exe", work)
        self.jdk = work / "jdk-21.0.13.1+2"
        self.aapt = work / "aapt2.exe"
        self.env = dict(os.environ)
        for name in ("CLASSPATH", "JDK_JAVA_OPTIONS", "_JAVA_OPTIONS", "JAVA_TOOL_OPTIONS"):
            self.env.pop(name, None)
        self.env.update(TEMP=str(work), TMP=str(work), JAVA_HOME=str(self.jdk))
        self.flags = ["-XX:-UsePerfData", "-Djava.io.tmpdir=" + str(work), "-Duser.home=" + str(work)]
        self.host_cp = os.pathsep.join(map(str, (work / "host", CACHE / "apksig.jar")))

    def run(self, *args, capture=False):
        result = subprocess.run(args, env=self.env, cwd=self.work, check=True, stdin=subprocess.DEVNULL,
                                stdout=subprocess.PIPE if capture else None, text=True, encoding="utf-8")
        return result.stdout

    def javac(self, *args):
        self.run(self.jdk / "bin/javac.exe", *("-J" + option for option in self.flags),
                 "-encoding", "UTF-8", "-proc:none", "-g:none", *args)

    def java(self, classpath, main, *args):
        self.run(self.jdk / "bin/java.exe", *self.flags, "-cp", classpath, main, *args)

    def compile_host(self):
        test_cp = os.pathsep.join((self.host_cp, str(CACHE / "android-all.jar")))
        self.javac("-classpath", test_cp, "-d", self.work / "host", HERE / "build/ReleaseTool.java",
                   HERE / "tests/WebPolicyTest.java", HERE / "src/WebPolicy.java",
                   HERE / "tests/CampaignTest.java", HERE / "src/Campaign.java",
                   HERE / "tests/PadMotionTest.java", HERE / "src/PadMotion.java")
        self.java(test_cp, "com.nearbycoder.sunskim.CampaignTest")
        self.java(test_cp, "com.nearbycoder.sunskim.PadMotionTest")

    def compile_app(self):
        work = self.work
        lib = CACHE / "android-all.jar"
        self.run(self.aapt, "compile", "--dir", HERE / "res", "-o", work / "res.zip")
        self.run(self.aapt, "link", "-I", lib, "--manifest", HERE / "AndroidManifest.xml",
                 "--java", work / "generated", "-o", work / "base.apk", work / "res.zip")
        self.javac("--release", "8", "-Xlint:-options", "-classpath", lib, "-d", work / "classes",
                   *sorted((work / "generated").rglob("*.java")), *sorted((HERE / "src").glob("*.java")))
        self.java(CACHE / "r8.jar", "com.android.tools.r8.D8", "--release", "--min-api", "26",
                  "--lib", self.jdk, "--lib", lib, "--output", work / "dex.zip",
                  *sorted((work / "classes").rglob("*.class")))

    def sign(self, unsigned, signed):
        shell = Path(os.environ["SystemRoot"]) / "System32/WindowsPowerShell/v1.0/powershell.exe"
        self.run(shell, "-NoProfile", "-NonInteractive", "-File", HERE / "Signing.ps1")
        for name in ("sunskim-2.p12", "passphrase.txt"):
            if (SIGNING / name).stat().st_nlink != 1:
                raise ValueError("Release key files must not be hard links.")
        self.java(self.host_cp, "ReleaseTool", "sign", PIN, signed, SIGNING, unsigned)

    def verify(self, apk):
        self.java(self.host_cp, "ReleaseTool", "verify", PIN, apk)
