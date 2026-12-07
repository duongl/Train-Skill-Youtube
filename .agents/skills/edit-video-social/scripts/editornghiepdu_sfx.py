"""Official EDITORNGHIEPDU SFX Library API Client Bridge (via local sfx-mcp stdio server).
Queries real, studio-grade SFX files from EDITORNGHIEPDU (whoosh, ui pop, check tick, slash swish,
sub-bass impact, bell/cash chime, card flip, button click) using the user's official agent token
at ~/.editornghiepdu/sfx-agent.json (issued by EDITORNGHIEPDU 2.0 -> AI AGENT -> Kết nối).

All downloaded/copied temporary working assets stay strictly inside _work_tmp/ and are deleted 100%
after the final .mp4 is exported into output/<Ten-Video>/.
"""
import json
import os
import subprocess

SFX_MCP_BIN = r"C:\Users\ASUS\AppData\Local\Programs\dmt-editornghiepdu\resources\agent\sfx-mcp\bin\sfx-mcp.js"

# Curated Vietnamese/English queries matching every social-commercial editing beat
ROLE_QUERIES = {
    "whoosh":   {"query": "short smooth whoosh transition", "durationMax": 1.2},
    "pop":      {"query": "ui bubble pop notification",     "durationMax": 0.8},
    "tick":     {"query": "ui click check tick",            "durationMax": 0.6},
    "slash":    {"query": "quick swish slash cut",          "durationMax": 1.0},
    "sub_drop": {"query": "soft cinematic bass boom hit",   "durationMax": 2.0},
    "chime":    {"query": "bright bell ding reward chime",  "durationMax": 1.8},
    "coupon":   {"query": "card flip paper swipe",          "durationMax": 1.0},
    "cta":      {"query": "button click notification ding", "durationMax": 1.2},
}


class EditorNghiepDuSFX:
    def __init__(self, mcp_bin=SFX_MCP_BIN):
        self.mcp_bin = mcp_bin
        self._proc = None
        self._req_id = 0

    def __enter__(self):
        if not os.path.isfile(self.mcp_bin):
            return self
        self._proc = subprocess.Popen(
            ["node", self.mcp_bin],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            encoding="utf-8",
        )
        self._rpc("initialize", {
            "protocolVersion": "2025-11-25",
            "capabilities": {},
            "clientInfo": {"name": "edit-video-social", "version": "1.0.0"},
        })
        self._notify("notifications/initialized", {})
        return self

    def __exit__(self, *args):
        if self._proc:
            try:
                self._proc.stdin.close()
                self._proc.terminate()
                self._proc.wait(timeout=3)
            except Exception:
                pass
            self._proc = None

    def _notify(self, method, params):
        if not self._proc:
            return
        self._proc.stdin.write(json.dumps({"jsonrpc": "2.0", "method": method, "params": params}) + "\n")
        self._proc.stdin.flush()

    def _rpc(self, method, params):
        if not self._proc:
            return None
        self._req_id += 1
        rid = self._req_id
        self._proc.stdin.write(json.dumps({"jsonrpc": "2.0", "id": rid, "method": method, "params": params}) + "\n")
        self._proc.stdin.flush()
        while True:
            line = self._proc.stdout.readline()
            if not line:
                return None
            line = line.strip()
            if not line:
                continue
            try:
                msg = json.loads(line)
            except json.JSONDecodeError:
                continue
            if msg.get("id") == rid:
                return msg.get("result")

    def call_tool(self, name, arguments=None):
        res = self._rpc("tools/call", {"name": name, "arguments": arguments or {}})
        if not res:
            return None
        # Parse JSON text returned inside MCP tool content
        for c in res.get("content", []):
            if c.get("type") == "text":
                try:
                    return json.loads(c["text"])
                except Exception:
                    return {"raw": c["text"]}
        return res

    def check_ready(self):
        st = self.call_tool("sfx_status", {})
        if not st or not st.get("ok"):
            return False, st
        return True, st

    def fetch_role_pack(self, roles=None):
        """Search & download real studio SFX files for each requested role.
        Returns dict: { role_name: absolute_audio_path }.
        """
        ok, st = self.check_ready()
        if not ok:
            return {}, st
        want = roles or list(ROLE_QUERIES.keys())
        ids_by_role = {}
        for role in want:
            q = ROLE_QUERIES.get(role, {"query": role, "durationMax": 2.0})
            res = self.call_tool("sfx_search", {
                "query": q["query"],
                "durationMax": q.get("durationMax", 2.0),
                "sort": "relevance",
                "limit": 5,
            })
            items = (res or {}).get("items") or (res or {}).get("results") or []
            if items:
                ids_by_role[role] = items[0].get("id") or items[0].get("slug")
        if not ids_by_role:
            return {}, st

        resolved = self.call_tool("sfx_resolve", {
            "ids": list(set(ids_by_role.values())),
            "purpose": "download",
            "download": True,
        })
        path_by_id = {}
        for item in (resolved or {}).get("items") or (resolved or {}).get("results") or []:
            iid = item.get("id") or item.get("slug")
            fp = item.get("localPath") or item.get("path") or item.get("filePath")
            if iid and fp and os.path.isfile(fp):
                path_by_id[iid] = fp

        out = {}
        for role, iid in ids_by_role.items():
            if iid in path_by_id:
                out[role] = path_by_id[iid]
        return out, st


if __name__ == "__main__":
    with EditorNghiepDuSFX() as cli:
        ok, st = cli.check_ready()
        print("EDITORNGHIEPDU SFX READY:", ok)
        print(json.dumps(st, ensure_ascii=False, indent=2))
