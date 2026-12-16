"""Cache only the instruments used to render Iron Refrain outside the game."""
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from io import BytesIO
from pathlib import Path
import sys
from urllib.request import urlopen
from zipfile import ZipFile


def fetch(url, path):
    if path.exists():
        return
    with urlopen(url, timeout=60) as response:
        data = response.read()
    if not data.startswith(b"RIFF"):
        raise ValueError(f"Expected a WAV from {url}")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)


def guitar_files():
    notes = "e3 f3 gb3 g3 a3 bb3 b3 c4 d4 e4 gb4 g4 a4 b4 c5 d5 e5 gb5 g5 a5 b5 c6 d6 e6".split()
    for i, note in enumerate(notes):
        for color in (["green", "black"] if i < 16 else ["black"]):
            takes = 4 if note in ("e3", "b3") else 2
            for take in range(1, takes + 1):
                yield color, "ord", f"twang_{note}_f_rr{take}.wav"
                if i < 13:
                    yield color, "stac", f"staccato_{note}_rr{take}.wav"


def archive(url, destination):
    with urlopen(url, timeout=90) as response:
        data = response.read()
    with ZipFile(BytesIO(data)) as bank:
        for member in bank.namelist():
            if member.endswith(".wav") and not member.startswith("__MACOSX/"):
                bank.extract(member, destination)


def verify(folder, expected):
    files = sorted(folder.rglob("*.wav"), key=lambda path: path.as_posix())
    digest = sha256(b"".join(sha256(path.read_bytes()).digest() for path in files))
    if digest.hexdigest() != expected:
        raise ValueError(f"Unexpected instrument files in {folder}. Check the source or use a fresh cache.")
    print(f"{folder.name}: verified {len(files)} samples")


if __name__ == "__main__":
    root = Path(sys.argv[1])
    version = "b3b3249d37dc977a1a297bd2dc053e6d9b6b805c"
    base = f"https://raw.githubusercontent.com/sfzinstruments/karoryfer.black-and-green-guitars/{version}/Samples"
    with ThreadPoolExecutor(6) as pool:
        jobs = [pool.submit(fetch, f"{base}/{color}/{kind}/{name}", root / "guitar" / color / name)
                for color, kind, name in guitar_files()]
        for job in jobs:
            job.result()
    verify(root / "guitar", "41285ba262d0dba22348415b5ce772633efcb6685ebb2ed63b9e0dc0ececadf3")
    if not (root / "drums").exists():
        archive("https://audizer.com/sample-packs/muldjord-kit-wav.zip", root / "drums")
    verify(root / "drums", "531c63b4f39fa8646dac9252416996e1c213125a78751a40c302d58271317c32")
    if not (root / "ir").exists():
        archive("https://darwinscat.com/sound-utils/cabinet-ir-utility/samples/jesters-brutal-pack.zip",
                root / "ir")
    verify(root / "ir", "4030db135b799358933694a40403075235391b07428a5c2d07a4f71665a891a6")
