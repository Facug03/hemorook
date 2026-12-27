"""merge_config.py DEFAULT OVERRIDES OUT   Deep-merges two YAML files; lists are replaced.
THREADS and HASH, when set in the environment, win over both files."""
import os
import sys

import yaml


def merge(a, b):
    for k, v in b.items():
        a[k] = merge(a[k], v) if isinstance(v, dict) and isinstance(a.get(k), dict) and k != "uci_options" else v
    return a

base, over = (yaml.safe_load(open(p)) for p in sys.argv[1:3])
config = merge(base, over)
for name in ("Threads", "Hash"):
    if os.environ.get(name.upper()):
        config["engine"]["uci_options"][name] = int(os.environ[name.upper()])
with open(sys.argv[3], "w") as f:
    yaml.safe_dump(config, f, sort_keys=False)
