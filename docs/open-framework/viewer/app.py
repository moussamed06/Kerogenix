"""The viewer on your own computer: the same page, with Python and OPM Flow running here instead of in the browser.
Usage: python app.py [CASE] [--port 8765] [--no-browser]      CASE: path of a model, with or without .EGRID
Only this computer can reach it, and every request needs the secret token in the address that is printed at the start."""
import argparse, importlib.util, json, os, pathlib, re, secrets, shutil, subprocess, sys, tempfile, threading, time, webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit
import view3d
HERE, EXT = pathlib.Path(__file__).resolve().parent, ("EGRID", "INIT", "UNRST", "SMSPEC", "UNSMRY")
KERNEL = """import os, sys
out = os.fdopen(os.dup(1), "w", encoding="utf-8"); os.dup2(os.open(os.devnull, os.O_WRONLY), 1); sys.path.insert(0, sys.argv[1]); os.chdir(sys.argv[2])
import workbench
for line in sys.stdin: out.write(workbench.handle(line) + "\\n"); out.flush()"""
# OPM Flow is a separate program (GPL). If only its Python package is installed, a separate process starts it.
FLOW = "import sys; from opm.simulators import BlackOilSimulator as B; sys.exit(B(sys.argv[1], args=sys.argv[2:]).run())"
OUTPUT = re.compile(r"\.(EGRID|GRID|INIT|UNRST|SMSPEC|UNSMRY|ESMRY|RFT|FT|PRT|DBG|INFOSTEP|INFOITER|[FXSA]\d+)$", re.I)
def mirror(deck, name):
    """The Python package of OPM Flow always writes beside the deck. So it gets a copy of the deck in a new folder next to
    the original one, with links to the input files. Links to earlier results are left out: they would be written through."""
    new = deck.parent.parent / name; new.mkdir(); shutil.copy2(deck, new / deck.name)
    for f in deck.parent.iterdir():
        if f.name != deck.name and not (f.stem == deck.stem and OUTPUT.search(f.name)): (new / f.name).symlink_to(f, target_is_directory=f.is_dir())
    return new / deck.name
class State:
    def __init__(self): self.token, self.data, self.kernel, self.lock, self.case = secrets.token_urlsafe(24), pathlib.Path(tempfile.mkdtemp(prefix="workbench-")), None, threading.Lock(), None; self.flow = {"state": "", "step": 0, "steps": 0}; self.proc = None; self.gate = threading.Lock()
    def run(self, text):
        json.loads(text)
        with self.lock:
            if not self.kernel or self.kernel.poll() is not None: self.kernel = subprocess.Popen([sys.executable, "-c", KERNEL, str(HERE), str(self.data)], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, encoding="utf-8", env={**os.environ, "MPLBACKEND": "Agg", "PYTHONUTF8": "1"})
            try: self.kernel.stdin.write(text.replace("\n", " ") + "\n"); self.kernel.stdin.flush(); r = self.kernel.stdout.readline()
            except BrokenPipeError: r = ""
        if not r: raise ValueError("Python stopped. It starts fresh on the next run.")
        return r
    def stop(self):
        if self.kernel: self.kernel.kill()
    def simulate(self, deck, threads):
        d = pathlib.Path(deck).expanduser().resolve()
        if d.suffix.upper() != ".DATA" or not d.is_file(): raise ValueError("No .DATA file was found at that path.")
        exe = shutil.which("flow"); cmd = [exe] if exe else [sys.executable, "-c", FLOW] if have("opm.simulators") else None
        if not cmd: raise ValueError("OPM Flow is not installed. Install it with: pip install opm opm-simulators")
        with self.gate:
            if self.flow["state"] == "running": raise ValueError("A simulation is already running.")
            stamp = time.strftime(f"{d.stem}-run-%Y%m%d-%H%M%S"); n = str(max(1, min(int(threads), os.cpu_count() or 1)))
            if exe: out = d.parent / stamp; out.mkdir(); extra = [f"--output-dir={out}"]
            else: d, extra = mirror(d, stamp), []; out = d.parent
            self.flow = s = {"state": "running", "step": 0, "steps": 0, "tail": ""}
            self.proc = p = subprocess.Popen([*cmd, str(d), *extra, f"--threads-per-process={n}"], cwd=d.parent, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL, text=True, errors="replace", env={**os.environ, "OMP_NUM_THREADS": n, "PYTHONUNBUFFERED": "1"})
        def follow():
            last = []
            with open(out / "run.log", "w") as log:
                for line in p.stdout:
                    log.write(line); last = (last + [line])[-25:]; m = re.match(r"\s*Report step\s+(\d+)/(\d+)", line)
                    if m: s["step"], s["steps"] = int(m[1]) + 1, int(m[2])
            ok = p.wait() == 0 and (out / f"{d.stem}.EGRID").exists() and (out / f"{d.stem}.UNRST").exists(); s["tail"] = "".join(last)
            if s["state"] != "stopped": s["state"] = "done" if ok else "failed"
            if ok: s["result"] = str(out / d.stem)
        threading.Thread(target=follow, daemon=True).start()
def have(name):
    try: return importlib.util.find_spec(name) is not None
    except ImportError: return False
def files(path):
    p = pathlib.Path(path).expanduser().resolve(); p = p.with_suffix("") if p.suffix[1:].upper() in EXT else p
    f = {e: q for e in EXT for q in (p.parent / f"{p.name}.{e}", p.parent / f"{p.name}.{e.lower()}") if q.is_file()}
    if "EGRID" not in f: raise ValueError(f"There is no {p.name}.EGRID in {p.parent}.")
    return {"name": p.name, "files": {e: {"path": str(q), "size": q.stat().st_size, "time": q.stat().st_mtime} for e, q in f.items()}}
def handler(S, port):
    class H(BaseHTTPRequestHandler):
        protocol_version, wbufsize, disable_nagle_algorithm = "HTTP/1.1", -1, True   # many short answers: send each in one piece
        def log_message(self, *a): pass
        def send(self, code, body, kind="application/json", **h):
            b = body if isinstance(body, bytes) else body.encode(); self.send_response(code)
            for k, v in {"Content-Type": kind, "Content-Length": str(len(b)), "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "X-Frame-Options": "DENY", **h}.items(): self.send_header(k, v)
            self.end_headers(); self.wfile.write(b)
        def answer(self):
            u = urlsplit(self.path); q = {k: v[0] for k, v in parse_qs(u.query).items()}; n = int(self.headers.get("Content-Length") or 0)
            # a web page elsewhere must not be able to reach this program, even through a changed host name
            if self.headers.get("Host") not in (f"127.0.0.1:{port}", f"localhost:{port}") or not secrets.compare_digest((q.get("token") if u.path == "/" else self.headers.get("X-Token")) or "", S.token): self.close_connection = True; return self.send(403, json.dumps({"error": "Use the address that the program printed at the start."}))
            try:
                key = (self.command, u.path)
                if key == ("POST", "/api/file"):
                    to = S.data / re.sub(r"[^\w.\-]", "_", q["name"]).lstrip("."); left = n
                    with open(to, "wb") as f:
                        while left > 0:
                            b = self.rfile.read(min(left, 1 << 20))
                            if not b: raise ValueError("The file did not arrive completely.")
                            f.write(b); left -= len(b)
                    return self.send(200, json.dumps({"path": str(to)}))
                body = self.rfile.read(n).decode()
                if key == ("GET", "/"): return self.send(200, view3d.page(local={"token": S.token, "path": S.case}), "text/html; charset=utf-8")
                if key == ("GET", "/api/tools"): return self.send(200, json.dumps({"flow": bool(shutil.which("flow")) or have("opm.simulators"), **{k: have(k) for k in ("neqsim", "xtgeo", "dlisio", "segyio", "gempy", "ert")}}))
                if key == ("GET", "/api/open"): return self.send(200, json.dumps(files(q["path"])))
                if key == ("GET", "/api/data"):
                    p = pathlib.Path(q["path"]); a, b = map(int, re.fullmatch(r"bytes=(\d+)-(\d+)", self.headers.get("Range", "")).groups())
                    if p.suffix[1:].upper() not in EXT: raise ValueError("Only model files can be read.")
                    with open(p, "rb") as f: f.seek(a); return self.send(206, f.read(b - a + 1), "application/octet-stream")
                if key == ("POST", "/api/run"): return self.send(200, S.run(body))
                if key == ("POST", "/api/stop"): S.stop(); return self.send(200, "{}")
                if key == ("GET", "/api/flow"): return self.send(200, json.dumps(S.flow))
                if key == ("POST", "/api/flow"): r = json.loads(body); S.simulate(r["deck"], r["threads"]); return self.send(200, "{}")
                if key == ("DELETE", "/api/flow"):
                    if S.flow["state"] == "running": S.flow["state"] = "stopped"; S.proc.terminate()
                    return self.send(200, "{}")
                self.send(404, json.dumps({"error": "Not found."}))
            except (ValueError, KeyError, AttributeError, OSError) as e: self.close_connection = True; self.send(400, json.dumps({"error": str(e) or "The request was not understood."}))
        do_GET = do_POST = do_DELETE = answer
    return H
def main():
    a = argparse.ArgumentParser(description=__doc__.split("\n")[0]); a.add_argument("case", nargs="?"); a.add_argument("--port", type=int, default=8765); a.add_argument("--no-browser", action="store_true"); a = a.parse_args()
    S = State()
    if a.case: files(a.case); S.case = str(pathlib.Path(a.case).expanduser().resolve())
    s = ThreadingHTTPServer(("127.0.0.1", a.port), handler(S, a.port)); s.daemon_threads = True; url = f"http://127.0.0.1:{a.port}/?token={S.token}"; print("Open this address:", url, "\nPress Ctrl+C to stop.", flush=True)
    if not a.no_browser: webbrowser.open(url)
    try: s.serve_forever()
    except KeyboardInterrupt: pass
    finally:
        S.stop()
        if S.proc and S.proc.poll() is None: S.proc.terminate()
        shutil.rmtree(S.data, ignore_errors=True)
if __name__ == "__main__": main()
