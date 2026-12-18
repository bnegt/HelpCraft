# HelpCrafts röststudio

Starta sidan från repots rot med `python3 narration-studio/serve.py` och öppna
<http://127.0.0.1:8765/>. Filmlistan läser videofiler och YouTube-metadata från
`docs/help` och `out/help`, med manus från `docs/manus` där de finns. Uppdatera
sidan efter att en film lagts till. Röststudion visar även de två pågående
filmerna med sina tidsatta manus.
Den visar röster som webbläsaren erbjuder på den enhet där sidan öppnas.

Välj video och kapitel, korta vid behov texten i Röstprov och jämför en syntetisk
röst med en egen mikrofoninspelning. En tom rad lägger in den extra styckepausen.
Inspelningen ligger tillfälligt i webbläsaren. Röstmenyn märker röster som kan
använda en nätverkstjänst. De lokala röstproven fungerar med installerade röster
och mikrofonprovet kräver webbläsarens tillåtelse.

Spara ljudval och röstinställningar per video i webbläsaren, eller ladda ned dem
som JSON. Om en film saknar manus kan du skriva in en egen provtext.

Använd `--host 0.0.0.0` för att öppna studion på det lokala nätverket.
`--project-root` kan peka på en annan checkout för filmlistan och
`--production-manus` på katalogen `docs/manus/camcraft` i en arbetskopia med
nyare manus för de pågående filmerna.

## OpenAI-röstprov

I avsnittet **OpenAI-röstprov** kan du välja Marin eller Cedar, redigera
röstinstruktionen och provtexten och spara dem för den valda filmen. Sample
Plate-filmerna kan spela befintliga ljudprov från `out/voiceover-openai`.
För ett nytt prov kan du kopiera instruktionen till **Vibe** och texten till
**Script** på OpenAI.fm och välja samma röst där.

## Lokala syntetiska röster med Piper

Om webbläsaren saknar röster, eller om du vill testa samma röster på olika
datorer, kan du köra studion med Piper. Installationen och de två röstmodellerna
ligger i lokala kataloger. Provtexten skickas till den dator som kör studion.

```sh
uv venv .venv --python 3.13
uv pip install --python .venv/bin/python 'piper-tts==1.9.2'
.venv/bin/python -m piper_tts.download_voices --data-dir out/narration-voices en_US-lessac-medium en_GB-alba-medium
.venv/bin/python narration-studio/serve.py
```

[Dokumentation för Piper](https://github.com/OHF-Voice/piper1-gpl)

## Kokoro, lokalt i Docker

Kokoros engelska röster (till exempel `bm_george`, som läste Deep dive · 2D Adaptive först; nu läser `am_eric` den) kommer med i
röstmenyn när containern `kokoro-tts` svarar på port 8880 (`KOKORO_URL`, standard
`http://127.0.0.1:8880/v1`). Den kör på processorn, så grafikkortet är ledigt. Texten lämnar inte datorn.

```sh
docker run -d --name kokoro-tts --restart unless-stopped -p 127.0.0.1:8880:8880 ghcr.io/remsky/kokoro-fastapi-cpu:latest
```

En berättad film (en `tests/fixtures/voice/<film>/script.json`, klippen görs med `scripts/voice-clips.cjs`)
visas som "berättad", med ett kapitel per klipp, tidsatt efter klippen.
