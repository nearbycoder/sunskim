"""Generate the nine SKM1 files for the six SUNSKIM vehicles."""
import argparse
import aircraft
import components
import vehicles
from rig import PARTS, RIGS


def build(key):
    if key in PARTS:
        module = components
    elif RIGS[key]['mode'] == 'hover':
        module = aircraft
    else:
        module = vehicles
    return getattr(module, key)()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    keys = [*PARTS, *RIGS]
    parser.add_argument("parts", nargs="*", help="Space-separated mesh keys. Default is all nine.")
    names = parser.parse_args().parts or keys
    unknown = set(names)-set(keys)
    if unknown:
        parser.error(f"Unknown part {sorted(unknown)}. Choose from {keys}.")
    for name in names:
        build(name).save(name)


if __name__ == "__main__":
    main()
