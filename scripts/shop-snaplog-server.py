"""เซิร์ฟเวอร์ทดสอบร้านสะดวกซื้อในเครื่อง + เก็บ log ภาพสแกน
ใช้:  python scripts/shop-snaplog-server.py   แล้วเปิด http://127.0.0.1:8123/coding/shop/index.html
- เสิร์ฟไฟล์ใน web/public
- รับ POST /__snaplog จากหน้า shop → เก็บภาพ + ผลอ่านไว้ที่ snaplog/ (ไม่ขึ้น git)
"""
import base64, csv, datetime, json, os, re
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "web", "public")
LOG = os.path.join(ROOT, "snaplog")
os.makedirs(LOG, exist_ok=True)
FIELDS = ["time", "file", "source", "ok", "code", "width", "height", "error", "ua"]


class H(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=PUBLIC, **k)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")  # แก้ไฟล์แล้วรีเฟรชเห็นของใหม่ทันที
        super().end_headers()

    def do_GET(self):
        if self.path.startswith("/__snaplog/"):  # ให้หน้าเว็บเปิดภาพ log มาทดสอบตัวอ่านซ้ำได้
            name = os.path.basename(self.path.split("?")[0])
            f = os.path.join(LOG, name)
            if name == "list":
                body = json.dumps(sorted(x for x in os.listdir(LOG) if x.endswith(".jpg"))).encode()
                ctype = "application/json"
            elif os.path.isfile(f):
                body = open(f, "rb").read(); ctype = "image/jpeg"
            else:
                return self.send_error(404)
            self.send_response(200); self.send_header("Content-Type", ctype); self.end_headers(); self.wfile.write(body)
            return
        super().do_GET()

    def do_POST(self):
        if self.path != "/__snaplog":
            return self.send_error(404)
        n = int(self.headers.get("Content-Length", 0))
        if n > 15_000_000:
            return self.send_error(413)
        d = json.loads(self.rfile.read(n))
        ts = datetime.datetime.now().strftime("%Y%m%d-%H%M%S-%f")[:-3]
        code = re.sub(r"[^0-9A-Za-z_-]", "", str(d.get("code") or ""))[:40]
        name = f"{ts}_{d.get('source','?')}_{'ok' if d.get('ok') else 'fail'}{'_' + code if code else ''}.jpg"
        img = str(d.get("image", "")).split(",", 1)[-1]
        with open(os.path.join(LOG, name), "wb") as f:
            f.write(base64.b64decode(img))
        path = os.path.join(LOG, "log.csv")
        new = not os.path.exists(path)
        with open(path, "a", newline="", encoding="utf-8-sig") as f:
            w = csv.DictWriter(f, FIELDS)
            if new:
                w.writeheader()
            w.writerow({"time": ts, "file": name, "source": d.get("source"), "ok": d.get("ok"), "code": d.get("code") or "",
                        "width": d.get("w"), "height": d.get("h"), "error": str(d.get("error") or "")[:200],
                        "ua": self.headers.get("User-Agent", "")[:120]})
        self.send_response(204)
        self.end_headers()


if __name__ == "__main__":
    print("http://127.0.0.1:8123/coding/shop/index.html  log:", LOG, flush=True)
    ThreadingHTTPServer(("127.0.0.1", 8123), H).serve_forever()
