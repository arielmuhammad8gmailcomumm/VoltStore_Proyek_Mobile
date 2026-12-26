import asyncio, json, subprocess, pathlib
import edge_tts

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "media" / "explainer" / "audio"
OUT.mkdir(parents=True, exist_ok=True)
cfg = json.loads((ROOT / "scripts" / "explainer" / "scenes.json").read_text(encoding="utf-8"))
voice, rate, pitch = cfg["voice"], cfg["rate"], cfg.get("pitch", "+0Hz")

async def synth(scene, sem):
    async with sem:
        out = OUT / f"{scene['id']}.mp3"
        for attempt in range(4):
            try:
                words = []
                com = edge_tts.Communicate(scene["narration"], voice, rate=rate, pitch=pitch, boundary="WordBoundary")
                with open(out, "wb") as f:
                    async for chunk in com.stream():
                        if chunk["type"] == "audio":
                            f.write(chunk["data"])
                        elif chunk["type"] == "WordBoundary":
                            words.append({
                                "t": round(chunk["offset"] / 1e7, 3),
                                "d": round(chunk["duration"] / 1e7, 3),
                                "w": chunk["text"],
                            })
                if out.exists() and out.stat().st_size > 2000:
                    dur = float(subprocess.check_output([
                        "ffprobe", "-v", "error", "-show_entries", "format=duration",
                        "-of", "csv=p=0", str(out)
                    ]).decode().strip())
                    print(f"{scene['id']} ok {dur:.2f}s words={len(words)}", flush=True)
                    return scene["id"], round(dur, 3), words
            except Exception as e:
                print(f"{scene['id']} attempt {attempt} failed: {e}", flush=True)
                await asyncio.sleep(1.5)
        raise RuntimeError(f"TTS gagal untuk {scene['id']}")

async def main():
    sem = asyncio.Semaphore(2)
    res = await asyncio.gather(*[synth(s, sem) for s in cfg["scenes"]])
    data, words_data = {}, {}
    for s in cfg["scenes"]:
        for sid, dur, words in res:
            if sid == s["id"]:
                data[sid] = {"chapter": s["chapter"], "title": s["title"], "vo": dur}
                words_data[sid] = words
    (ROOT / "scripts" / "explainer" / "vo-durations.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    (ROOT / "scripts" / "explainer" / "vo-words.json").write_text(json.dumps(words_data, ensure_ascii=False, indent=1), encoding="utf-8")
    print("total VO", round(sum(d[1] for d in res), 2), "s")

asyncio.run(main())
