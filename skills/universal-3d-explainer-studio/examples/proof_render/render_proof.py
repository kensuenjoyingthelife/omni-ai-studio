import http.server
import pathlib
import socketserver
import threading
from playwright.sync_api import sync_playwright

root_dir = pathlib.Path(__file__).parent.resolve()
out_dir = root_dir / "out"
out_dir.mkdir(exist_ok=True)


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(root_dir), **kwargs)

    def log_message(self, format, *args):
        pass


with socketserver.TCPServer(("127.0.0.1", 0), QuietHandler) as httpd:
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()

    with sync_playwright() as p:
        browser = p.chromium.launch(
            args=[
                "--use-gl=angle",
                "--use-angle=swiftshader",
                "--enable-webgl",
                "--ignore-gpu-blocklist",
            ]
        )
        page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
        page.on("pageerror", lambda err: print("PAGE ERROR:", err))
        page.goto(f"http://127.0.0.1:{port}/scene.html")
        page.wait_for_function("window.__READY === true", timeout=20000)

        for shot in ["corridor", "void_xray", "blueprint_loop", "roblox_town"]:
            page.evaluate(f"window.setShot('{shot}')")
            page.wait_for_timeout(150)
            page.screenshot(path=str(out_dir / f"proof_{shot}.png"))
        browser.close()
    httpd.shutdown()

print("Rendered 4 dual-category proof shots successfully!")
