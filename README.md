# py-runner

[![License: AGPL-3.0-or-later](https://img.shields.io/badge/License-AGPL--3.0--or--later-blue.svg)](LICENSE)
[![Python >=3.10](https://img.shields.io/badge/python-%3E%3D3.10-blue.svg)](pyproject.toml)
[![PyPI](https://img.shields.io/pypi/v/py-runner-kernel.svg)](https://pypi.org/project/py-runner-kernel/)
[![Docs](https://img.shields.io/badge/docs-GitHub%20Pages-blue.svg)](https://rightfix.github.io/py-runner-docs/)

Persistent Python code runner: **string in, JSON out**. A lightweight,
ipykernel-like execution library — no Jupyter server, no ZMQ. The core library
uses only the standard library; the lab GUI's LSP integration requires
`python-lsp-server` (installed automatically).

📖 **Full documentation: https://rightfix.github.io/py-runner-docs/**

```python
from py_runner import Kernel

k = Kernel()
k.execute("x = 40 + 2")
print(k.execute("x + 1"))
# {"output": null,
#  "display": [{"type": "text/plain", "data": "43"}],
#  "error": null, "execution_count": 2, "execution_time": 0.0001}
```

## Install

```bash
pip install py-runner-kernel
```

Requires Python >= 3.10. The core library is standard-library-only; the
`py-runner lab` GUI additionally requires `python-lsp-server` (pulled in by
pip) for completion, hover, and diagnostics.

## Quickstart

```python
from py_runner import Kernel, execute, execute_json

# Module-level shared kernel
execute("import math")
print(execute_json("math.sqrt(16)"))

# Isolated session kernel (one per user/request)
k = Kernel(on_input=lambda prompt: "bob", max_history=100)
r = k.execute('name = input("who? ")\nname.upper()')
assert r["display"][0]["data"] == "'BOB'"
```

Each result is a JSON-serializable dict:

| key | value |
|---|---|
| `output` | captured stdout (`str \| None`) |
| `display` | rich values (`[{type, data}]`: `text/plain`, `text/html`, `image/png` base64, …) |
| `error` | traceback / warning text (`str \| None`) |
| `execution_count` | incrementing cell number |
| `execution_time` | seconds (float) |

## Features

- **Persistent namespace** with Jupyter-style `_`, `__`, `___` and bounded `Out[N]` history
- **Last-expression display** — DataFrames as HTML, arrays/tensors summarized, matplotlib figures as PNG, trailing `;` suppresses output
- **Magics**: `%time`, `%timeit`, `%who`/`%whos`, `%run`, `%pip`, `!shell`, `%reset`
- **Long runs**: `timeout=`, cooperative `interrupt()`, `on_stream` chunks, `on_heartbeat` for silent `fit()` loops, tqdm `\r` collapsing, `logging`/`warnings` capture
- **Sandboxing**: `allow_shell=False`, `allow_pip=False`, `set_address_space_limit(mb)` (Unix), `reset(keep_imports=True)`
- **CLI**: `py-runner -c "1+1"`, `py-runner script.py`, `... | py-runner`, with `--timeout`, `--no-shell`, `--no-pip`

## CLI

```bash
py-runner -c "print(2 + 3)"
py-runner analysis.py --timeout 300 > result.json
cat cell.py | py-runner
python -m py_runner -c "1+1"
```

## Notebook GUI

```bash
py-runner lab --port 8000 --dir ./notebooks
```

JupyterLab-like notebook editor at `http://localhost:8000`: file browser,
code/markdown cells, run-all/interrupt, rich outputs, per-notebook isolated
sessions. Run it from an activated virtualenv and executed code sees that
env's libraries — the kernel pill shows the active `prefix`. Files are jailed
to `--dir`; localhost only (dual-stack IPv4+IPv6). The browser lists all
non-hidden files (data files are shown for reference; notebooks are openable),
and relative paths in your cells (`pd.read_csv('data.csv')`) resolve inside
`--dir`. Completion/hover/lint come from a shared `pylsp` process over `/lsp`.

## Project structure

```text
py_runner/
├── __init__.py   # public API: Kernel, execute, execute_json, reset, main
├── kernel.py     # persistent execution kernel (threaded, timeouts, input)
├── magics.py     # %time, %pip, !shell, … (sandbox-flaggable)
├── display.py    # rich display collector (pandas/numpy/PIL/matplotlib)
├── streams.py    # thread-routed streaming stdout, tqdm \r handling
└── utils.py      # guarded imports, address-space limit helper
```

## Development

```bash
uv sync            # create .venv
uv run python -c "from py_runner import execute; print(execute('1+1'))"
uv build           # wheel + sdist in dist/
uv publish --publish-url https://test.pypi.org/legacy/  # trial run
```

## HTTP server

```bash
py-runner-serve --host localhost --port 8000 --max-sessions 100 --dir ./notebooks
```

```bash
S=$(curl -s -X POST localhost:8000/sessions | python3 -c "import sys,json; print(json.load(sys.stdin)['session_id'])")
curl -s -X POST localhost:8000/execute \
  -d "{\"session_id\":\"$S\",\"code\":\"x = 40 + 2\"}"
curl -s -X POST localhost:8000/execute \
  -d "{\"session_id\":\"$S\",\"code\":\"x + 1\"}"        # display: 43 (state kept)
curl -s -X POST localhost:8000/interrupt \
  -d "{\"session_id\":\"$S\"}"
curl -s localhost:8000/sessions                          # list live sessions
curl -s -X DELETE localhost:8000/sessions/$S             # destroy session
```

Sessions are server-generated UUIDs, live until deleted (no idle timeout),
and isolated per ID. Kernels default to `allow_shell=false, allow_pip=false`;
pass `{"allow_shell": true}` to `POST /sessions` to relax per session.
`--dir` pins the cwd for relative paths. `POST /sessions/{id}/files` accepts
`{"files": [{"path": "data.csv", "content": "..."}]}` to seed a jailed
per-session workspace that `/execute` uses as its cwd — used by jupyter-acode
to make notebook data files visible to kernel code.

## License

AGPL-3.0-or-later — see [LICENSE](LICENSE). Note the network clause
(§13): if you serve a modified version over a network, you must offer its
source to those users.
