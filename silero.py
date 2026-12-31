"""SpeakSkill personal offline pack generator, Python 3.11.
Silero Team, v5_6_ru, CC BY-NC-SA 4.0, noncommercial use only.
https://github.com/snakers4/silero-models/blob/master/LICENSE
Run the copy downloaded from SpeakSkill. Prompts stay on this computer.
"""
import base64
import io
import hashlib
import json
from pathlib import Path
import re
import struct
import wave

PAYLOAD = "__SPEAKSKILL_KEYS__"
MODEL = "https://models.silero.ai/models/tts/ru/v5_6_ru.pt"
SPEAKERS = {"male": "aidar", "female": "baya"}


def render(model, key):
    engine, voice, rate, text = json.loads(key)
    if engine != "silero-v5_6-ru-v1" or rate != 1 or not 0 < len(text) <= 2000:
        raise ValueError("Invalid Silero task")
    phrase = re.sub(r"\s*\(it\)\s*$", "", text, flags=re.I)
    phrase = phrase.replace("(а)", "а" if voice == "female" else "").strip()
    audio = model.apply_tts(text=phrase, speaker=SPEAKERS[voice], sample_rate=24000)
    pcm = audio.detach().cpu().numpy().clip(-1, 1)
    if not 0 < pcm.size <= 24000 * 180:
        raise ValueError("Invalid clip length")
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setparams((1, 2, 24000, 0, "NONE", "NONE"))
        w.writeframes((pcm * 32767).astype("<i2").tobytes())
    return buf.getvalue()


def write_part(dest, clips):
    items = [{"k": key, "n": len(wav)} for key, wav in clips]
    header = json.dumps({"version": 1, "items": items}, ensure_ascii=False).encode()
    if len(header) > 4 * 1024**2:
        raise ValueError("Header too large")
    tmp = dest.with_suffix(".tmp")
    with tmp.open("wb") as f:
        f.write(b"SFAUDIO1" + struct.pack("<I", len(header)) + header)
        for _, wav in clips:
            f.write(wav)
    tmp.replace(dest)
    print(dest, flush=True)


def generate(model, keys, folder):
    clips, size, part, errors = [], 0, 1, []
    for i, key in enumerate(keys, 1):
        try:
            wav = render(model, key)
        except Exception as exc:
            errors.append(f"{key}: {exc}")
            if len(errors) == i == 3:
                raise
            continue
        clips.append((key, wav))
        size += len(wav)
        print(f"{i}/{len(keys)}", flush=True)
        if size >= 96 * 1024**2 or len(clips) >= 300:
            write_part(folder / f"Silero-{part:03}.sfaudio", clips)
            part += 1
            clips, size = [], 0
    if clips:
        write_part(folder / f"Silero-{part:03}.sfaudio", clips)
    if errors:
        (folder / "errors.txt").write_text("\n".join(errors), encoding="utf-8")
        raise SystemExit(f"Пропущено заданий: {len(errors)}. См. errors.txt")


if __name__ == "__main__":
    if PAYLOAD.startswith("__"):
        raise SystemExit("Скачайте генератор с заданиями в настройках SpeakSkill.")
    keys = json.loads(base64.b64decode(PAYLOAD))
    print("Silero Team · CC BY-NC-SA 4.0 · Только некоммерческое использование")
    if input("Начать генерацию для личной практики? [y/N] ").strip().lower() != "y":
        raise SystemExit()
    import torch
    from tempfile import mkdtemp
    torch.set_num_threads(4)
    cache = Path(torch.hub.get_dir()) / "checkpoints"
    cache.mkdir(parents=True, exist_ok=True)
    path = cache / "v5_6_ru.pt"
    if not path.exists():
        torch.hub.download_url_to_file(MODEL, str(path))
    with path.open("rb") as source:
        if hashlib.file_digest(source, "sha256").hexdigest() != "04cc9b1d08ce38bcaa9d02c488d80d3e6806d17f7eaa7c95982f36a3cbf50b2e":
            raise SystemExit("Файл Silero не совпадает с проверенной версией. Загрузка остановлена.")
    model = torch.package.PackageImporter(str(path)).load_pickle("tts_models", "model")
    model.to(torch.device("cpu"))
    folder = Path(mkdtemp(prefix="SpeakSkill-Silero-", dir=Path(__file__).resolve().parent))
    print(folder)
    with torch.no_grad():
        generate(model, keys, folder)
