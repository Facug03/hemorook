"""merge_config.py DEFAULT OVERRIDES OUT   Deep-merges two YAML files; lists are replaced."""
import sys

import yaml


def merge(a, b):
    for k, v in b.items():
        a[k] = merge(a[k], v) if isinstance(v, dict) and isinstance(a.get(k), dict) and k != "uci_options" else v
    return a

base, over = (yaml.safe_load(open(p)) for p in sys.argv[1:3])
with open(sys.argv[3], "w") as f:
    yaml.safe_dump(merge(base, over), f, sort_keys=False)
