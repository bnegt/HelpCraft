const projects = [
  { id: "roughing", title: "Video 1 · 3D roughing och finishing", runtime: "5:30" },
  { id: "tooling", title: "Video 2 · CNC tooling", runtime: "11:30" },
  { id: "adaptive", title: "Deep dive · 2D Adaptive", runtime: "4:20", source: "/manus/voice/deepdive-adaptive.md" },
];
const element = id => document.getElementById(id);
const ui = Object.fromEntries([
  "videos", "chapters", "source", "timing", "chapter-title", "sample", "reset",
  "listen", "stop", "record", "own-audio", "synthetic-audio", "status", "notes", "production", "format",
  "voice", "voice-help", "rate", "rate-value", "pitch", "pitch-value", "pause",
  "pause-value", "direction", "save", "export", "save-status",
].map(id => [id, element(id)]));
const storageKey = "helpcraft.narration.v1";
const defaults = { format: "undecided", voice: "", rate: 0.95, pitch: 1, pause: 400, direction: "" };
const synth = window.speechSynthesis;
const edits = new Map();
let project = projects[0];
let chapterIndex = 0;
let manuscripts = new Map();
let profiles = {};
let voices = [];
let piperVoices = [];
let voiceRun = 0;
let activeUtterance;
let pauseTimer;
let capture;
let audioUrl;
let syntheticUrl;
let voiceRequest;
let microphonePending = false;

try {
  profiles = JSON.parse(localStorage.getItem(storageKey)) || {};
} catch {
  profiles = {};
}

function parseManuscript(text) {
  const chapters = [];
  let chapter;
  for (const line of text.split(/\r?\n/)) {
    const heading = line.match(/^#{2,3} (\d+:\d\d–\d+:\d\d) · (.+)$/);
    if (heading) {
      chapter = { timing: heading[1], title: heading[2], narration: [], notes: [] };
      chapters.push(chapter);
    } else if (line.startsWith("## ")) {
      chapter = undefined;
    } else if (chapter && line.startsWith("> ")) {
      chapter.narration.push(line.slice(2));
    } else if (chapter) {
      chapter.notes.push(line);
    }
  }
  return chapters;
}

function navButton(title, subtitle, selected, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = title;
  button.setAttribute("aria-current", selected ? "true" : "false");
  const hint = document.createElement("small");
  hint.textContent = subtitle;
  button.append(hint);
  button.addEventListener("click", action);
  return button;
}

function currentChapter() {
  return manuscripts.get(project.id)?.[chapterIndex];
}

function chapterKey() {
  return project.id + ":" + chapterIndex;
}

function showChapter() {
  if (!currentChapter()) return;
  const chapter = currentChapter();
  ui.videos.replaceChildren(...projects.map(option => navButton(option.title, option.runtime, option === project, () => {
    if (project !== option) selectChapter(option, 0);
  })));
  ui.chapters.replaceChildren(...manuscripts.get(project.id).map((option, index) =>
    navButton(option.title, option.timing, index === chapterIndex, () => {
      if (index !== chapterIndex) selectChapter(project, index);
    })));
  ui.source.href = project.source ?? "/manus/" + project.id + ".md";
  ui.timing.textContent = chapter.timing;
  ui["chapter-title"].textContent = chapter.title;
  ui.sample.value = edits.get(chapterKey()) ?? chapter.narration.join("\n\n");
  ui.notes.textContent = chapter.notes.join("\n").trim().replaceAll("**", "");
  ui.production.open = false;
}

function selectChapter(nextProject, nextIndex) {
  stopSpeech();
  clearSyntheticAudio();
  discardRecording();
  ui.status.textContent = "";
  const changedProject = project !== nextProject;
  project = nextProject;
  chapterIndex = nextIndex;
  showChapter();
  if (changedProject) updateControls();
}

function selectedVoice() {
  return voices.find(voice => voice.voiceURI === ui.voice.value);
}

function showVoiceInfo() {
  const chosen = selectedVoice();
  ui["voice-help"].textContent = !voices.length
    ? "Webbläsaren visar inga syntetiska röster här. Du kan ändå prova mikrofonen."
    : !chosen
      ? "Välj en röst för provlyssning."
      : chosen.piperId
        ? chosen.engine + ", lokalt på datorn. Tonhöjd används för webbläsarröster."
        : chosen.localService
          ? "Lokal webbläsarröst."
          : "Den här rösten kan använda röstleverantörens nätverkstjänst.";
  ui.pitch.disabled = Boolean(chosen?.piperId);
  ui.listen.disabled = !chosen || !currentChapter();
}

function updateVoices() {
  const browserVoices = (synth?.getVoices() ?? []).filter(voice => /^en(?:[-_]|$)/i.test(voice.lang));
  browserVoices.sort((a, b) => Number(b.localService) - Number(a.localService) || a.name.localeCompare(b.name));
  voices = [...piperVoices, ...browserVoices];
  const preferred = ui.voice.value || profiles[project.id]?.voice;
  const placeholder = new Option(voices.length ? "Välj engelsk röst" : "Inga engelska röster tillgängliga", "");
  ui.voice.replaceChildren(placeholder, ...voices.map(voice =>
    new Option(voice.name + " · " + voice.lang + (voice.piperId ? " · " + voice.engine : voice.localService ? "" : " · nätverk"), voice.voiceURI)));
  const match = voices.find(voice => voice.voiceURI === preferred);
  const localDefault = voices.find(voice => voice.localService);
  ui.voice.value = match?.voiceURI ?? (preferred ? "" : localDefault?.voiceURI ?? "");
  showVoiceInfo();
}

function updateSliders() {
  ui["rate-value"].value = Number(ui.rate.value).toFixed(2) + "×";
  ui["pitch-value"].value = Number(ui.pitch.value).toFixed(2);
  ui["pause-value"].value = ui.pause.value + " ms";
}

function updateControls() {
  const profile = { ...defaults, ...profiles[project.id] };
  for (const field of ["format", "rate", "pitch", "pause", "direction"]) ui[field].value = profile[field];
  ui.voice.value = profile.voice;
  updateSliders();
  updateVoices();
  ui["save-status"].textContent = "Inställningar sparas för varje video i den här webbläsaren.";
}

function currentProfile() {
  return {
    format: ui.format.value,
    voice: ui.voice.value,
    voiceName: selectedVoice()?.name ?? "",
    language: selectedVoice()?.lang ?? "en",
    rate: Number(ui.rate.value),
    pitch: Number(ui.pitch.value),
    pause: Number(ui.pause.value),
    direction: ui.direction.value,
  };
}

function stopSpeech() {
  voiceRun++;
  clearTimeout(pauseTimer);
  synth?.cancel();
  voiceRequest?.abort();
  voiceRequest = undefined;
  ui["synthetic-audio"].pause();
  activeUtterance = undefined;
  ui.stop.disabled = true;
}

function clearSyntheticAudio() {
  const audio = ui["synthetic-audio"];
  audio.pause();
  audio.removeAttribute("src");
  audio.hidden = true;
  if (syntheticUrl) URL.revokeObjectURL(syntheticUrl);
  syntheticUrl = undefined;
}

async function playPiper(voice, text, rate, pause, run) {
  clearSyntheticAudio();
  const controller = new AbortController();
  voiceRequest = controller;
  try {
    const response = await fetch("/api/speech", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ voice: voice.piperId, text, rate, pause }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error("Röstprovet kunde inte skapas.");
    const blob = await response.blob();
    if (run !== voiceRun) return;
    syntheticUrl = URL.createObjectURL(blob);
    const audio = ui["synthetic-audio"];
    audio.src = syntheticUrl;
    audio.hidden = false;
    ui.status.textContent = "Röstprov från " + voice.name + ".";
    audio.play().catch(() => {
      if (run === voiceRun) ui.status.textContent = "Tryck på play för att höra röstprovet.";
    });
  } catch {
    if (run === voiceRun) {
      ui.stop.disabled = true;
      ui.status.textContent = "Röstprovet kunde inte skapas. Prova ett kortare utdrag eller en annan röst.";
    }
  } finally {
    if (voiceRequest === controller) voiceRequest = undefined;
  }
}

function playSpeech() {
  const voice = selectedVoice();
  const segments = ui.sample.value.split(/\n\s*\n/).map(part => part.trim()).filter(Boolean);
  if (!voice || !segments.length) {
    ui.status.textContent = "Välj en röst och skriv en replik.";
    return;
  }
  stopSpeech();
  ui["own-audio"].pause();
  const run = voiceRun;
  const { rate, pitch, pause } = currentProfile();
  ui.stop.disabled = false;
  if (voice.piperId) {
    ui.status.textContent = "Skapar röstprov med " + voice.name + "…";
    void playPiper(voice, ui.sample.value, rate, pause, run);
    return;
  }
  clearSyntheticAudio();
  ui.status.textContent = "Spelar upp " + voice.name + "…";
  const next = index => {
    if (run !== voiceRun) return;
    if (index >= segments.length) {
      ui.stop.disabled = true;
      ui.status.textContent = "Röstprovet är klart.";
      return;
    }
    const utterance = new SpeechSynthesisUtterance(segments[index]);
    activeUtterance = utterance;
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.onend = () => {
      if (run !== voiceRun) return;
      activeUtterance = undefined;
      if (index + 1 === segments.length) next(index + 1);
      else pauseTimer = setTimeout(() => next(index + 1), pause);
    };
    utterance.onerror = () => {
      if (run !== voiceRun) return;
      stopSpeech();
      ui.status.textContent = "Rösten kunde inte spelas upp. Prova en annan röst eller mikrofonen.";
    };
    try {
      synth.speak(activeUtterance);
    } catch {
      utterance.onerror();
    }
  };
  next(0);
}

function discardRecording() {
  if (capture?.recorder.state === "recording") capture.recorder.stop();
  capture = undefined;
  if (audioUrl) URL.revokeObjectURL(audioUrl);
  audioUrl = undefined;
  ui["own-audio"].pause();
  ui["own-audio"].removeAttribute("src");
  ui["own-audio"].hidden = true;
  ui.record.textContent = "● Spela in egen röst";
  ui.record.disabled = microphonePending;
}

async function recordVoice() {
  if (microphonePending) return;
  if (capture?.recorder.state === "recording") {
    capture.recorder.stop();
    ui.record.disabled = true;
    return;
  }
  stopSpeech();
  discardRecording();
  const key = chapterKey();
  microphonePending = true;
  ui.record.disabled = true;
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (key !== chapterKey()) {
      stream.getTracks().forEach(track => track.stop());
      return;
    }
    const recorder = new MediaRecorder(stream);
    const recording = { recorder };
    capture = recording;
    const chunks = [];
    recorder.ondataavailable = event => {
      if (event.data.size) chunks.push(event.data);
    };
    recorder.onstop = () => {
      stream.getTracks().forEach(track => track.stop());
      if (capture !== recording) return;
      capture = undefined;
      ui.record.disabled = false;
      ui.record.textContent = "● Spela in egen röst";
      if (!chunks.length) {
        ui.status.textContent = "Inspelningen innehöll inget ljud.";
        return;
      }
      audioUrl = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType }));
      ui["own-audio"].src = audioUrl;
      ui["own-audio"].hidden = false;
      ui.status.textContent = "Spela upp din inspelning här för att jämföra.";
    };
    recorder.start();
    ui.record.textContent = "■ Avsluta inspelning";
    ui.status.textContent = "Spelar in mikrofonen…";
  } catch {
    stream?.getTracks().forEach(track => track.stop());
    ui.status.textContent = "Mikrofonen kunde inte starta. Kontrollera webbläsarens mikrofonbehörighet.";
  } finally {
    microphonePending = false;
    ui.record.disabled = false;
  }
}

function saveSettings() {
  profiles[project.id] = currentProfile();
  try {
    localStorage.setItem(storageKey, JSON.stringify(profiles));
    ui["save-status"].textContent = "Inställningarna är sparade för den här videon.";
  } catch {
    ui["save-status"].textContent = "Webbläsaren blockerade sparandet. Du kan ladda ned inställningarna som JSON.";
  }
}

function exportSettings() {
  const settings = { ...profiles, [project.id]: currentProfile() };
  const url = URL.createObjectURL(new Blob([JSON.stringify({ version: 1, videos: settings }, null, 2) + "\n"], {
    type: "application/json",
  }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "helpcraft-rostinstallningar.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

ui.sample.addEventListener("input", () => edits.set(chapterKey(), ui.sample.value));
ui.reset.addEventListener("click", () => {
  edits.delete(chapterKey());
  showChapter();
});
ui.voice.addEventListener("change", showVoiceInfo);
for (const field of ["rate", "pitch", "pause"]) ui[field].addEventListener("input", updateSliders);
ui.listen.addEventListener("click", playSpeech);
ui.stop.addEventListener("click", () => {
  stopSpeech();
  ui.status.textContent = "Uppspelningen stoppades.";
});
ui.record.addEventListener("click", recordVoice);
ui.save.addEventListener("click", saveSettings);
ui.export.addEventListener("click", exportSettings);
ui["own-audio"].addEventListener("play", stopSpeech);
ui["synthetic-audio"].addEventListener("play", () => {
  ui["own-audio"].pause();
  ui.stop.disabled = false;
});
ui["synthetic-audio"].addEventListener("ended", () => {
  ui.stop.disabled = true;
});
synth?.addEventListener("voiceschanged", updateVoices);
window.addEventListener("pagehide", () => {
  stopSpeech();
  clearSyntheticAudio();
  discardRecording();
});

try {
  const results = await Promise.all(projects.map(async item => {
    const response = await fetch(item.source ?? "/manus/" + item.id + ".md");
    if (!response.ok) throw new Error("Manuset kunde inte hämtas.");
    const chapters = parseManuscript(await response.text());
    if (!chapters.length) throw new Error("Manuset har inga tidsatta kapitel.");
    return [item.id, chapters];
  }));
  manuscripts = new Map(results);
  try {
    const response = await fetch("/api/voices");
    if (response.ok) {
      piperVoices = (await response.json()).map(({ id, name, lang, engine = "Piper" }) => ({
        voiceURI: (id.startsWith("kokoro:") ? "" : "piper:") + id, name, lang, piperId: id, engine, localService: true,
      }));
    }
  } catch {
    piperVoices = [];
  }
  showChapter();
  updateControls();
} catch (error) {
  ui["chapter-title"].textContent = error.message;
  for (const action of ["listen", "record", "save", "export", "reset"]) ui[action].disabled = true;
}
