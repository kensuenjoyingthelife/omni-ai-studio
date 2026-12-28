#!/usr/bin/env python3
"""
High-speed multi-worker Headless WebGL -> FFmpeg 1080x1920 30fps H.264 MP4 Renderer.
Supports:
  --preview-only : renders 1 key still per scene (7 stills) in ~4 seconds for Mandatory Visual QA
  --full         : renders all frames across parallel browser tabs and pipes directly into FFmpeg + -14 LUFS master_mix.wav!
"""

import argparse
import concurrent.futures
import http.server
import json
import math
import os
import pathlib
import socketserver
import subprocess
import threading
import time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path("/home/antigravity/honda-click-v4-video").resolve()
TIMELINE = json.loads((ROOT / "audio" / "timeline.json").read_text(encoding="utf-8"))


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, format, *args):
        pass


def render_chunk(worker_id: int, port: int, start_frame: int, end_frame: int, frames_dir: pathlib.Path):
    with sync_playwright() as p:
        browser = p.chromium.launch(
            args=[
                "--use-gl=angle",
                "--use-angle=swiftshader",
                "--enable-webgl",
                "--ignore-gpu-blocklist",
                "--disable-dev-shm-usage",
            ]
        )
        page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
        page.goto(f"http://127.0.0.1:{port}/index.html")
        page.wait_for_function("window.__READY === true", timeout=25000)

        for f in range(start_frame, end_frame):
            page.evaluate(f"window.renderFrame({f})")
            page.screenshot(
                path=str(frames_dir / f"f_{f:05d}.jpg"),
                type="jpeg",
                quality=92,
            )
        browser.close()
    return worker_id, end_frame - start_frame


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--preview-only", action="store_true")
    parser.add_argument("--workers", type=int, default=min(8, max(2, os.cpu_count() or 4)))
    args = parser.parse_args()

    out_dir = ROOT / "out"
    out_dir.mkdir(exist_ok=True)

    with socketserver.ThreadingTCPServer(("127.0.0.1", 0), QuietHandler) as httpd:
        port = httpd.server_address[1]
        threading.Thread(target=httpd.serve_forever, daemon=True).start()

        if args.preview_only:
            prev_dir = out_dir / "preview_stills"
            prev_dir.mkdir(exist_ok=True)
            with sync_playwright() as p:
                browser = p.chromium.launch(
                    args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"]
                )
                page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
                page.on("pageerror", lambda err: print("PAGE ERROR:", err))
                page.goto(f"http://127.0.0.1:{port}/index.html")
                page.wait_for_function("window.__READY === true", timeout=25000)
                for sc in TIMELINE["scenes"]:
                    mid_f = int((sc["startFrame"] + sc["endFrame"]) // 2)
                    page.evaluate(f"window.renderFrame({mid_f})")
                    page.screenshot(path=str(prev_dir / f"scene_{sc['index']+1:02d}_f{mid_f}.jpg"), type="jpeg", quality=92)
                browser.close()
            print(f"Rendered {len(TIMELINE['scenes'])} scene QA stills to {prev_dir}")
            httpd.shutdown()
            return

        total_frames = TIMELINE["totalFrames"]
        frames_dir = out_dir / "frames_tmp"
        frames_dir.mkdir(exist_ok=True)

        t0 = time.time()
        workers = args.workers
        chunk_size = int(math.ceil(total_frames / workers))
        ranges = []
        for w in range(workers):
            sf = w * chunk_size
            ef = min(total_frames, (w + 1) * chunk_size)
            if sf < ef:
                ranges.append((w, sf, ef))

        print(f"Rendering {total_frames} frames (1080x1920 @ 30fps) across {len(ranges)} parallel WebGL workers...")
        with concurrent.futures.ProcessPoolExecutor(max_workers=len(ranges)) as pool:
            futs = [pool.submit(render_chunk, w, port, sf, ef, frames_dir) for (w, sf, ef) in ranges]
            for fut in concurrent.futures.as_completed(futs):
                wid, cnt = fut.result()
                print(f"  Worker {wid} finished {cnt} frames ({time.time() - t0:.1f}s elapsed)")

        httpd.shutdown()

    final_mp4 = out_dir / "Honda_Click_125_v4_3D_Explainer.mp4"
    master_wav = ROOT / "audio" / "master_mix.wav"
    print("Encoding H.264 1080x1920 MP4 + muxing -14 LUFS 4-Bus Audio...")
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-framerate", str(TIMELINE["fps"]),
            "-i", str(frames_dir / "f_%05d.jpg"),
            "-i", str(master_wav),
            "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "320k", "-ar", "48000",
            "-map", "0:v:0", "-map", "1:a:0",
            "-shortest", "-movflags", "+faststart",
            str(final_mp4),
        ],
        check=True,
    )
    print(f"DONE! Finished MP4: {final_mp4} ({final_mp4.stat().st_size / (1024*1024):.2f} MB) in {time.time() - t0:.1f}s")


if __name__ == "__main__":
    main()
