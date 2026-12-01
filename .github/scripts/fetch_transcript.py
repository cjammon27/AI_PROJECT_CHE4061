"""Pull YouTube auto-generated captions for the presentation into final/transcript.json.

Leaves the file untouched when no captions are available yet, so the page keeps
showing its "pending" message instead of an empty transcript.
"""
import datetime, glob, json, os, subprocess, sys, tempfile

VIDEO_ID = "HKTfhGIf7aw"
OUT = os.path.join("final", "transcript.json")

def main():
    with tempfile.TemporaryDirectory() as tmp:
        cmd = ["yt-dlp", "--skip-download", "--write-auto-subs", "--write-subs",
               "--sub-langs", "en.*,en", "--sub-format", "json3",
               "-o", os.path.join(tmp, "%(id)s.%(ext)s"),
               f"https://www.youtube.com/watch?v={VIDEO_ID}"]
        r = subprocess.run(cmd, capture_output=True, text=True)
        print(r.stdout[-2000:]); print(r.stderr[-2000:], file=sys.stderr)
        files = sorted(glob.glob(os.path.join(tmp, "*.json3")))
        if not files:
            print("No captions available yet; leaving transcript.json unchanged.")
            return
        # Prefer the auto-generated English track (verbatim auto-captions).
        path = next((f for f in files if ".en." in f or f.endswith(".en.json3")), files[0])
        lang = os.path.basename(path).split(".")[-2]
        data = json.load(open(path, encoding="utf-8"))

    segments = []
    for ev in data.get("events", []):
        segs = ev.get("segs")
        if not segs:
            continue
        text = "".join(s.get("utf8", "") for s in segs).replace("\n", " ").strip()
        if not text:
            continue
        segments.append({"start": round(ev.get("tStartMs", 0) / 1000, 2), "text": text})

    if not segments:
        print("Caption track was empty; leaving transcript.json unchanged.")
        return

    old = {}
    if os.path.exists(OUT):
        try:
            old = json.load(open(OUT, encoding="utf-8"))
        except ValueError:
            pass
    if old.get("segments") == segments:
        print("Transcript unchanged.")
        return

    out = {"video_id": VIDEO_ID, "status": "ready", "source": "YouTube auto-generated captions",
           "language": lang,
           "fetched": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
           "segments": segments}
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print(f"Wrote {len(segments)} caption lines to {OUT}")

if __name__ == "__main__":
    main()
