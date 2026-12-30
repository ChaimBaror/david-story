#!/usr/bin/env python3
"""Multi-voice Gemini narration for davids-ears: one multi-speaker TTS
call per page/language (fixed voice per character, docs/voices.md),
paced for the free-tier rate limit. Writes .mp3.b64 + narration JSON."""
import base64, json, os, subprocess, sys, time, urllib.request, wave
sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request, read_json_response

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, "scripts/.carnegie-audio-cache")
os.makedirs(CACHE, exist_ok=True)
data = json.load(open(os.path.join(ROOT, "scripts/carnegie-davids-ears.json")))
NAMES = {"narrator": "Narrator", "david": "David", "yael": "Yael"}
LANG_NAME = {"he": "Hebrew", "en": "English", "es": "Spanish", "fr": "French"}
MODELS = ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts", "gemini-2.5-pro-preview-tts", "gemini-3.1-flash-tts-preview", "gemini-2.5-flash-preview-tts"]

def tts_page(page, lang, wav):
    lines = "\n".join(f"{NAMES[s['speaker']]}: {s[lang]}" for s in page["segments"])
    speakers = sorted({s["speaker"] for s in page["segments"]})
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
            f"Narrator is a warm storyteller, David a kind older uncle, "
            f"Yael a cheerful seven-year-old girl:\n{lines}"}]}],
            "generationConfig": cfg}
    for attempt in range(15):
        req = urllib.request.Request(
            f"https://generativelanguage.googleapis.com/v1beta/models/{MODELS[attempt % len(MODELS)]}:generateContent",
            data=json.dumps(make_payload(MODELS[attempt % len(MODELS)])).encode(), headers={"Content-Type": "application/json"})
        add_surrogate_to_request(req, "custom.google-gemini",
                                 allowed_hosts=["generativelanguage.googleapis.com"])
        try:
            with urllib.request.urlopen(req, timeout=240) as r:
                resp = read_json_response(r)
            pcm = base64.b64decode(resp["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
            with wave.open(wav, "wb") as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm)
            return
        except Exception as e:
            body = ""
            try: body = e.read().decode()[:200]
            except Exception: pass
            print("retry", lang, attempt, getattr(e, "code", ""), body, flush=True)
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

narration = {}
for lang in ["he", "en", "es", "fr"]:
    narration[lang] = []
    for pi, page in enumerate(data["pages"], 1):
        wav = os.path.join(CACHE, f"page-{lang}-{pi}.wav")
        if not os.path.exists(wav):
            tts_page(page, lang, wav)
            time.sleep(21)  # free-tier pacing
        mp3 = os.path.join(CACHE, f"page-{lang}-{pi}.mp3")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", wav, "-codec:a",
                        "libmp3lame", "-b:a", "48k", "-ac", "1", mp3], check=True)
        outdir = os.path.join(ROOT, "public/stories/davids-ears/audio", lang)
        os.makedirs(outdir, exist_ok=True)
        b64 = base64.b64encode(open(mp3, "rb").read()).decode()
        with open(os.path.join(outdir, f"page-{pi:02d}.mp3.b64"), "w") as f:
            f.write("\n".join(b64[i:i+100] for i in range(0, len(b64), 100)))
        text = " ".join(s[lang] for s in page["segments"])
        narration[lang].append({
            "audio": f"/stories/davids-ears/audio/{lang}/page-{pi:02d}.mp3.b64",
            "starts": word_starts(text, duration(wav))})
        print(lang, pi, flush=True)

json.dump({"davids-ears": narration},
          open(os.path.join(ROOT, "scripts/davids-ears-narration.json"), "w"),
          ensure_ascii=False, indent=1)
print("DONE")
