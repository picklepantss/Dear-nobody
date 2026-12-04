import json, base64, subprocess, urllib.request, os, ssl, time
H = {"Authorization": "Bearer proxy-injected", "Content-Type": "application/json"}
def post(path, body, timeout=120):
    for i in range(7):
        try:
            r = urllib.request.Request("https://openrouter.ai/api/v1/" + path, json.dumps(body).encode(), H)
            return urllib.request.urlopen(r, timeout=timeout).read()
        except Exception as e:
            err = e; time.sleep(4 * (i + 1))
    raise err
def tts(text, voice, instr, out):
    b = {"model": "google/gemini-3.8-flash-tts", "input": text, "voice": voice}
    if instr: b["instructions"] = instr
    pcm = post("audio/speech", b); open(out + ".pcm", "wb").write(pcm)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", out + ".pcm", out + ".wav"], check=True)
    return len(pcm) / 48000
def listen(wav, q):
    a = base64.b64encode(open(wav, "rb").read()).decode()
    b = {"model": "google/gemini-3.8-flash", "messages": [{"role": "user", "content": [{"type": "text", "text": q}, {"type": "input_audio", "input_audio": {"data": a, "format": "wav"}}]}]}
    return json.loads(post("chat/completions", b))["choices"][0]["message"]["content"]
