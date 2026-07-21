from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs, unquote
from urllib.request import Request, urlopen
from urllib.error import URLError, HTTPError
import json
import mimetypes
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PORT = 8001


class LMSHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        parsed = urlparse(self.path)

        if parsed.path == "/api/courses":
            self.handle_courses()
            return

        if parsed.path == "/":
            target = ROOT / "index.html"
        else:
            target = ROOT / parsed.path.lstrip("/")

        if target.exists() and target.is_file():
            self.serve_file(target)
            return

        self.send_error(404, "Not found")

    def handle_courses(self):
        query = parse_qs(urlparse(self.path).query)
        moodle_url = (query.get("moodleUrl", [""])[0] or "").strip()
        token = (query.get("token", [""])[0] or "").strip()

        if not moodle_url or not token:
            self.send_json(400, {"error": "Moodle URL and token are required"})
            return

        params = {
            "wstoken": token,
            "wsfunction": "core_course_get_courses",
            "moodlewsrestformat": "json",
        }

        url = f"{moodle_url}?{self.build_query(params)}"

        try:
            req = Request(url, headers={"Accept": "application/json"})
            with urlopen(req, timeout=20) as resp:
                payload = resp.read().decode("utf-8")
                data = json.loads(payload)

            if isinstance(data, dict) and ("errorcode" in data or "exception" in data or "message" in data):
                self.send_json(502, {
                    "error": data.get("message") or data.get("error") or "Moodle returned an error payload",
                    "details": data,
                })
                return

            if not isinstance(data, list):
                self.send_json(502, {"error": "Unexpected Moodle response format", "details": data})
                return

            self.send_json(200, data)
        except HTTPError as exc:
            body = exc.read().decode("utf-8", errors="ignore")
            try:
                payload = json.loads(body)
                message = payload.get("message") or payload.get("error") or str(payload)
            except Exception:
                message = body or str(exc)
            self.send_json(exc.code, {"error": message})
        except Exception as exc:
            self.send_json(502, {"error": f"Failed to reach Moodle: {exc}"})

    def build_query(self, params):
        pairs = []
        for key, value in params.items():
            pairs.append(f"{key}={value}")
        return "&".join(pairs)

    def serve_file(self, path: Path):
        mime_type, _ = mimetypes.guess_type(str(path))
        if mime_type is None:
            mime_type = "application/octet-stream"

        content = path.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", mime_type)
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(content)

    def send_json(self, status, payload):
        data = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, format, *args):
        return


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", PORT), LMSHandler)
    print(f"LMS backend running on http://127.0.0.1:{PORT}")
    server.serve_forever()
