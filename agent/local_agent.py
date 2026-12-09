"""Agente local inicial: endpoint de saúde, sem execução de comandos remotos."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os

HOST = "127.0.0.1"
PORT = int(os.environ.get("SOLICITACAO_AGENT_PORT", "47831"))
VERSION = "1.0.0"
ALLOWED_ORIGINS = {
    "https://eqtlgo.github.io",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
}


class Handler(BaseHTTPRequestHandler):
    server_version = "SolicitacaoMateriaisAgent/" + VERSION

    def _cors(self):
        origin = self.headers.get("Origin", "")
        if origin in ALLOWED_ORIGINS:
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
            self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self):
        if self.path != "/health":
            self.send_error(404)
            return
        payload = json.dumps({"status": "ok", "version": VERSION}).encode("utf-8")
        self.send_response(200)
        self._cors()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(payload)

    def log_message(self, fmt, *args):
        return


if __name__ == "__main__":
    print(f"Agente local iniciado em http://{HOST}:{PORT} — versão {VERSION}")
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
