"""Receive Telegram-shaped requests for local practice."""
import json
from collections import deque
from http.server import BaseHTTPRequestHandler, HTTPServer

MESSAGES = deque(maxlen=100)
next_id = 1


class Handler(BaseHTTPRequestHandler):
    def send_json(self, status, data):
        payload = json.dumps(data, ensure_ascii=False, indent=2).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def do_GET(self):
        if self.path == "/messages":
            self.send_json(200, list(MESSAGES))
        else:
            self.send_json(404, {"ok": False})

    def do_POST(self):
        global next_id
        if self.path != "/botDEMO/sendMessage":
            return self.send_json(404, {"ok": False})
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= 8192:
                raise ValueError("Invalid body length")
            msg = json.loads(self.rfile.read(size))
            if not isinstance(msg, dict) or not msg.get("chat_id") or not isinstance(msg.get("text"), str) or not msg["text"]:
                raise ValueError("chat_id and text are required")
        except (ValueError, UnicodeError):
            return self.send_json(400, {"ok": False, "description": "Invalid sendMessage body"})
        result = {"message_id": next_id, "chat": {"id": msg["chat_id"]}, "text": msg["text"]}
        next_id += 1
        MESSAGES.append(result)
        self.send_json(200, {"ok": True, "result": result})


if __name__ == "__main__":
    HTTPServer(("0.0.0.0", 8091), Handler).serve_forever()
