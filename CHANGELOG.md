# Changelog

## [Unreleased]

- **Acode workspace bridge**: `py-runner-serve --dir DIR` pins the server's cwd
  (like `py-runner lab`); `/health` now reports `cwd`.
- `POST /sessions/{id}/files` seeds a jailed per-session data workspace from
  an Acode notebook folder (count/size capped, traversal rejected, cleaned up
  with the session). `/execute` temporarily chdirs into that workspace under
  a global lock, so `pd.read_csv('data.csv')` works for `content://` notebooks
  whose folder the Python process cannot see directly.
- HTTP routes now ignore query strings, like the lab's `/api` routes.

## [0.1.5]

- Recursive search now covers all non-hidden files; data-file results render
  inert with a path hint, like the file browser.
- Disconnected clients no longer dump `BrokenPipeError` tracebacks into the
  server console when a cell finishes after its request was cancelled.
- Documentation/metadata corrected: the core library is stdlib-only, but
  `python-lsp-server` is a hard dependency for the lab GUI; README intro
  duplication and stale TestPyPI badge removed.

## [0.1.4]

- File browser lists all files (csv, py, txt…) instead of only `.ipynb`;
  notebooks stay clickable, data files render inert with a path hint.
- Lab server pins its process cwd to `--dir` at startup, so relative paths
  in kernel code (`pd.read_csv("data.csv")`) resolve inside the jail
  regardless of where the CLI was launched; shared pylsp inherits the same
  workspace root.
- Editor popups are dark-themed: completion dropdown, hover docs, and lint
  tooltips were light-on-light (unreadable) because the CodeMirror theme was
  registered as light; the theme is now dark with explicit palette-matched
  tooltip/completion styling.

## [0.1.3]

- Notebook GUI: `py-runner lab` serves a JupyterLab-like editor (vanilla
  HTML/CSS/JS, offline) + kernel API in one localhost process. File browser
  jailed to `--dir` with subdirectories, recursive search, and save;
  per-notebook isolated sessions; kernel pill shows the active venv `prefix`.
  Frontend split by function (`js/api|markdown|outputs|state|session|files|
  cells|app`, `css/`).
- CodeMirror cell editors (bundled at build time, no runtime deps) with
  auto-close brackets, `Ctrl+Enter` to run, visible caret, focus retention
  across re-renders.
- LSP integration: `/lsp` WebSocket bridge to one shared `pylsp` process,
  per-cell documents, completions on typing, hover docs, lint gutter with
  pushed diagnostics, graceful plain-editor fallback. `python-lsp-server`
  is now a (floor-pinned) hard dependency; `/api/lsp-status` reports
  availability and the workspace root.
- Dual-stack localhost: IPv4 + IPv6 loopback sockets so `localhost` and
  `127.0.0.1` URLs both work; `Cache-Control: no-cache` on GUI assets;
  query strings no longer break API routing.
- Worker stdio loop hardened to pure `readline()` (iterator+readline mixing
  could stall input replies).
- Django-style request logs (`[day/Mon/year hh:mm:ss] "METHOD path" status`)
  with slow-execute durations and TTY-only colors; startup banners report
  version, dir, LSP state, and URL.
- `/health` reports the package `version` (no more hardcoded banner);
  PyPI metadata gains Homepage/Repository/Issues links.
- Subprocess-per-session isolation reverted: sessions run in-process again
  (`process.py`/`worker.py` kept dormant); same for its test suite.

## [0.1.2]

- HTTP server: CORS preflight (`OPTIONS → 204`) + `Access-Control-Allow-Origin: *` so WebView frontends (Acode) can fetch it.

## [0.1.1]

- HTTP server (`py-runner-serve`): session registry with server-generated UUIDs, execute/interrupt/stats/list/delete, `--max-sessions` cap, no idle timeout.
- Kernel: worker-thread execution with `timeout=`, cooperative `interrupt()`, `heartbeat_interval`/`on_heartbeat`, thread-routed stdout/stderr, logging + warnings capture, tqdm `\\r` collapsing, ANSI stripping.
- Kernel: `input()` via `on_input` callbacks; `ast`-based last-expression eval; trailing `;` suppression; display caps + tensor summaries.
- Magics: `%pip`, `!shell` (both flaggable via `allow_pip`/`allow_shell`).
- Ops: bounded `Out[N]` history (`max_history`), `reset(keep_imports=…)`, `clear_history()`, `stats()`, `set_address_space_limit()` (Unix).
- Distribution renamed to `py-runner-kernel` (PyPI `py-runner` collides with `pyrunner`); flat layout; hatchling backend.
- Licensing: AGPL-3.0-or-later, `LICENSE` shipped in both artifacts.

## [0.1.0]

- Initial release as `py-runner`: persistent `Kernel` with `execute`/`execute_json`, magics (`%time`, `%timeit`, `%who`, `%run`, `%matplotlib`, `%reset`), matplotlib/PIL/cv2/pandas/numpy display capture, `py-runner` CLI.
