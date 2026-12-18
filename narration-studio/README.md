# HelpCrafts röststudio

Starta sidan från repots rot med `python3 narration-studio/serve.py` och öppna
<http://127.0.0.1:8765/>. Sidan läser de två Markdown-manusen direkt från projektet.
Den visar röster som webbläsaren erbjuder på den enhet där sidan öppnas.

Välj video och kapitel, korta vid behov texten i Röstprov och jämför en syntetisk
röst med en egen mikrofoninspelning. En tom rad lägger in den extra styckepausen.
Inspelningen ligger tillfälligt i webbläsaren. Röstmenyn märker röster som kan
använda en nätverkstjänst. De lokala röstproven fungerar med installerade röster
och mikrofonprovet kräver webbläsarens tillåtelse.

Spara ljudval och röstinställningar per video i webbläsaren, eller ladda ned dem
som JSON. Inställningarna är produktionsunderlag för de två filmerna.

## Lokala syntetiska röster med Piper

Om webbläsaren saknar röster, eller om du vill testa samma röster på olika
datorer, kan du köra studion med Piper. Installationen och de två röstmodellerna
ligger i lokala kataloger. Provtexten skickas till studion på localhost.

```sh
uv venv .venv --python 3.13
uv pip install --python .venv/bin/python 'piper-tts==1.9.2'
.venv/bin/python -m piper_tts.download_voices --data-dir out/narration-voices en_US-lessac-medium en_GB-alba-medium
.venv/bin/python narration-studio/serve.py
```

[Dokumentation för Piper](https://github.com/OHF-Voice/piper1-gpl)

## Kokoro, lokalt i Docker

Kokoros engelska röster (till exempel `bm_george`, som läser Deep dive · 2D Adaptive) kommer med i
röstmenyn när containern `kokoro-tts` svarar på port 8880. Den kör på processorn, så grafikkortet
är ledigt för Strata eller Ollama. Texten lämnar inte datorn.

```sh
docker run -d --name kokoro-tts --restart unless-stopped -p 127.0.0.1:8880:8880 ghcr.io/remsky/kokoro-fastapi-cpu:latest
python3 narration-studio/serve.py
```

En annan adress anges med `KOKORO_URL` (standard `http://127.0.0.1:8880/v1`). Videon
**Deep dive · 2D Adaptive** läses direkt från `tests/fixtures/voice/deepdive-adaptive/script.json`,
ett kapitel per klipp, tidsatt efter klippen. Filmens klipp görs med `scripts/voice-clips.cjs`.
