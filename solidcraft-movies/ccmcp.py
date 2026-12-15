"""Tiny MCP client for CamCraft's --mcp-port: newline-delimited JSON-RPC over a plain TCP socket."""
import json, socket


class CamCraft:
    def __init__(self, port=7803, host="127.0.0.1", timeout=600):
        self.s = socket.create_connection((host, port), timeout=timeout)
        self.f = self.s.makefile("rw", encoding="utf-8", newline="\n")
        self.n = 0
        self.rpc("initialize", {"protocolVersion": "2025-06-18", "capabilities": {},
                                "clientInfo": {"name": "helpcraft-movie", "version": "1"}})
        self._send({"jsonrpc": "2.0", "method": "notifications/initialized"})
        self.tools = {t["name"]: t for t in self.rpc("tools/list", {})["tools"]}

    def _send(self, msg):
        self.f.write(json.dumps(msg) + "\n"); self.f.flush()

    def rpc(self, method, params):
        self.n += 1
        self._send({"jsonrpc": "2.0", "id": self.n, "method": method, "params": params})
        while True:
            line = self.f.readline()
            if not line: raise RuntimeError("camcraft closed the connection")
            msg = json.loads(line)
            if msg.get("id") == self.n:
                if "error" in msg: raise RuntimeError(f"{method}: {msg['error']}")
                return msg["result"]

    def call(self, _tool, **args):
        r = self.rpc("tools/call", {"name": _tool, "arguments": args})
        text = "".join(c.get("text", "") for c in r.get("content", []) if c.get("type") == "text")
        if r.get("isError"): raise RuntimeError(f"{_tool} {args}: {text}")
        try: return json.loads(text)
        except ValueError: return text
