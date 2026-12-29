"""Rebuild the game-ready SKM files. Run from any working directory."""
import os
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
import argparse

from equipment import array, beacon, light, pad
from cargo import belt, hopper, ore
from gate import gate
from hub import hub

MODELS = {fn.__name__:fn for fn in (hub, pad, beacon, array, light, gate, belt, hopper, ore)}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("assets",nargs="*",help="Names without the .skm extension. Default is the whole set.")
    args = parser.parse_args()
    for name in (args.assets or MODELS):
        if name not in MODELS:
            parser.error(f"Unknown asset {name}. Choose from {', '.join(MODELS)}")
        MODELS[name]().save(name)
