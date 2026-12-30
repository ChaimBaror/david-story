#!/usr/bin/env python3
"""Multi-voice Gemini narration for a Carnegie story: one multi-speaker
TTS call per page/language (fixed voice per character, docs/voices.md),
paced for the free-tier rate limit. Writes .mp3.b64 + narration JSON.

Usage: generate-carnegie-audio.py [slug]   (default: davids-ears)
Input:  scripts/carnegie-<slug>.json  ({slug, voices, pages[].segments[]})
Output: public/stories/<slug>/audio/<lang>/page-NN.mp3.b64
        scripts/<slug>-narration.json
"""
import base64, json, os, subprocess, sys, time, urllib.request, wave
sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request, read_json_response

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, "scripts/.carnegie-audio-cache")
NAMES = {"narrator": "Narrator", "david": "David", "yael": "Yael", "noa": "Noa"}
DESCRIPTIONS = {
    "narrator": "Narrator is a warm storyteller",
    "david": "David a kind older uncle",
    "yael": "Yael a cheerful seven-year-old girl",
    "noa": "Noa a cheerful young girl cousin",
}
ORDER = ["narrator", "david", "yael", "noa"]
LANG_NAME = {"he": "Hebrew", "en": "English", "es": "Spanish", "fr": "French"}
MODELS = ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts", "gemini-2.5-pro-preview-tts", "gemini-3.1-flash-tts-preview", "gemini-2.5-flash-preview-tts"]

def tts_page(data, page, lang, wav):
    lines = "\n".join(f"{NAMES[s['speaker']]}: {s[lang]}" for s in page["segments"])
    speakers = sorted({s["speaker"] for s in page["segments"]})
    cast = ", ".join(DESCRIPTIONS[s] for s in ORDER if s in data["voices"])
    def make_payload(model):
        cfg = {"responseModalities": ["AUDIO"], "speechConfig": {
            "multiSpeakerVoiceConfig": {"speakerVoiceConfigs": [
                {"speaker": NAMES[s], "voiceConfig": {"prebuiltVoiceConfig":
                    {"voiceName": data["voices"][s]}}} for s in speakers]}}}
        if model.startswith("gemini-3.8"):
            parts = [{"text": s2[lang], "speech_metadata": {"speaker": NAMES[s2["speaker"]]}}
                     for s2 in page["segments"]]
            return {"contents": [{"parts": parts}], "generationConfig": cfg}
        return {"contents": [{"parts": [{"text":
            f"TTS the following {LANG_NAME[lang]} children's story page. "
            f"{cast}:\n{lines}"}]}],
            "generationConfig": cfg}
    for attempt in range(15):
        model = MODELS[attempt % len(MODELS)]
        req = urllib.request.Request(
            f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
            data=json.dumps(make_payload(model)).encode(), headers={"Content-Type": "application/json"})
        add_surrogate_to_request(req, "custom.google-gemini",
                                 allowed_hosts=["generativelanguage.googleapis.com"])
        try:
            with urllib.request.urlopen(req, timeout=240) as r:
                resp = read_json_response(r)
            pcm = base64.b64decode(resp["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
            if len(pcm) < 48000:  # <1s of 24kHz 16-bit audio: treat as failure
                raise ValueError(f"suspiciously short audio: {len(pcm)} bytes")
            with wave.open(wav, "wb") as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm)
            return model
        except Exception as e:
            body = ""
            try: body = e.read().decode()[:300]
            except Exception: pass
            print("retry", lang, attempt, model, getattr(e, "code", ""), body, flush=True)
            time.sleep(20)
    raise SystemExit(f"TTS failed {lang} {wav}")

def duration(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries",
        "format=duration", "-of", "csv=p=0", path]).decode().strip())

def word_starts(text, dur):
    words = text.split(" ")
    weights = [max(len(w), 2) + (3 if w.endswith((".", "!", "?", ":")) else 0) for w in words]
    total, starts, t = sum(weights), [], 0.1
    usable = max(dur - 0.3, 0.5)
    for w in weights:
        starts.append(round(t, 2)); t += usable * w / total
    return starts

def cache_path(slug, lang, pi, ext):
    # davids-ears keeps its original flat cache names; other stories are
    # namespaced so pages never collide across stories.
    name = (f"page-{lang}-{pi}.{ext}" if slug == "davids-ears"
            else f"{slug}-page-{lang}-{pi}.{ext}")
    return os.path.join(CACHE, name)

def main(slug):
    os.makedirs(CACHE, exist_ok=True)
    data = json.load(open(os.path.join(ROOT, f"scripts/carnegie-{slug}.json")))
    assert data.get("slug", slug) == slug, (data.get("slug"), slug)
    narration = {}
    for lang in ["he", "en", "es", "fr"]:
        narration[lang] = []
        for pi, page in enumerate(data["pages"], 1):
            wav = cache_path(slug, lang, pi, "wav")
            if not os.path.exists(wav):
                model = tts_page(data, page, lang, wav)
                print("OK", lang, pi, model, f"{duration(wav):.1f}s", flush=True)
                time.sleep(21)  # free-tier pacing
            else:
                print("CACHE", lang, pi, f"{duration(wav):.1f}s", flush=True)
            mp3 = cache_path(slug, lang, pi, "mp3")
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", wav, "-codec:a",
                            "libmp3lame", "-b:a", "48k", "-ac", "1", mp3], check=True)
            outdir = os.path.join(ROOT, f"public/stories/{slug}/audio", lang)
            os.makedirs(outdir, exist_ok=True)
            b64 = base64.b64encode(open(mp3, "rb").read()).decode()
            with open(os.path.join(outdir, f"page-{pi:02d}.mp3.b64"), "w") as f:
                f.write("\n".join(b64[i:i+100] for i in range(0, len(b64), 100)))
            text = " ".join(s[lang] for s in page["segments"])
            narration[lang].append({
                "audio": f"/stories/{slug}/audio/{lang}/page-{pi:02d}.mp3.b64",
                "starts": word_starts(text, duration(wav))})
            print(lang, pi, flush=True)
    json.dump({slug: narration},
              open(os.path.join(ROOT, f"scripts/{slug}-narration.json"), "w"),
              ensure_ascii=False, indent=1)
    print("DONE", slug)

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "davids-ears")
