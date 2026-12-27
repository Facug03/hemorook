"""Download shards of the Lichess evaluation dataset and turn them into training records.

Usage: fetch.py FIRST LAST   (shard numbers, inclusive)

Each shard lists one row per variation. Only the best variation of the deepest evaluation of
each position is kept, and `build/prep` does the chess: legality, quietness, packing.
"""
import pathlib
import subprocess
import sys

import numpy as np
import pyarrow as pa
import pyarrow.compute as pc
import pyarrow.parquet as pq

URL = "https://huggingface.co/datasets/Lichess/chess-position-evaluations/resolve/main/data/data_%04d.parquet"
here = pathlib.Path(__file__).parent
data = here / "data"
data.mkdir(exist_ok=True)


def lines(batch):
    fen = batch["fen"]
    n = len(fen)
    new_fen = np.ones(n, bool)
    new_fen[1:] = pc.not_equal(fen[1:], fen[:-1]).to_numpy(zero_copy_only=False)
    depth = batch["depth"].to_numpy(zero_copy_only=False).astype(np.int64)
    knodes = batch["knodes"].to_numpy(zero_copy_only=False).astype(np.int64)
    first = new_fen.copy()
    first[1:] |= (depth[1:] != depth[:-1]) | (knodes[1:] != knodes[:-1])
    group = np.cumsum(new_fen)
    idx = np.nonzero(first)[0]
    # Deepest evaluation per position, the earliest one on ties.
    order = idx[np.lexsort((idx, -depth[idx], group[idx]))]
    keep = order[np.r_[True, group[order][1:] != group[order][:-1]]]
    t = batch.take(pa.array(keep))
    t = t.filter(pc.is_valid(t["cp"]))
    s = lambda c: pc.cast(t[c], pa.string())
    return pc.binary_join_element_wise(
        '{"fen":"', s("fen"), '","evals":[{"pvs":[{"cp":', s("cp"), ',"line":"', s("line"),
        '"}],"depth":', s("depth"), "}]}\n", "")


def main(a, b):
    for k in range(a, b + 1):
        out = data / f"evals_{k:02d}.bin"
        if out.exists():
            continue
        src = data / f"tmp_{k:02d}.parquet"
        subprocess.run(["curl", "-sSfL", "--retry", "3", "-o", src, URL % k], check=True)
        part = out.with_suffix(".part")
        with open(part, "wb") as f:
            p = subprocess.Popen([here.parent / "build/prep"], stdin=subprocess.PIPE, stdout=f)
            for batch in pq.ParquetFile(src).iter_batches(1 << 19):
                arr = pc.cast(lines(batch), pa.binary())
                o = np.frombuffer(arr.buffers()[1], np.int32)[arr.offset:arr.offset + len(arr) + 1]
                p.stdin.write(memoryview(arr.buffers()[2])[o[0]:o[-1]])
            p.stdin.close()
            if p.wait() != 0:
                raise SystemExit("prep failed")
        part.rename(out)
        src.unlink()
        print(out.name, out.stat().st_size // 32, "positions", flush=True)


main(int(sys.argv[1]), int(sys.argv[2]))
