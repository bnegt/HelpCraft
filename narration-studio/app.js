const element = id => document.getElementById(id);
const ui = Object.fromEntries([
  "videos", "chapters", "chapter-picker", "source", "youtube", "movie", "timing", "chapter-title", "sample", "reset",
  "listen", "stop", "record", "own-audio", "synthetic-audio", "status", "notes", "production", "format",
  "voice", "voice-help", "rate", "rate-value", "pitch", "pitch-value", "pause",
  "pause-value", "direction", "save", "export", "save-status",
  "openai-voice", "openai-direction", "openai-text", "openai-examples", "openai-audio",
  "openai-video-box", "openai-video", "openai-status",
].map(id => [id, element(id)]));
const storageKey = "helpcraft.narration.v1";
const defaults = { format: "undecided", voice: "", rate: 0.95, pitch: 1, pause: 400, direction: "" };
const openaiDirection = "Speak in natural, conversational English like a calm machinist showing a colleague the next step. Keep the delivery relaxed, with brief pauses between sentences. Give the measurements a little emphasis. Avoid a promotional or announcer tone. Read the script exactly.";
const samplePlateText = "I’m roughing around the boss with a twelve-millimeter flat end mill. I’ll take four millimeters per level and leave three tenths of a millimeter for finishing. That gives the next passes a little material to take off the walls and floor.";
const openaiHelp = "Kopiera instruktionen och provtexten till fälten Vibe och Script för att skapa ett nytt prov.";
const synth = window.speechSynthesis;
const edits = new Map();
let project;
let chapterIndex = 0;
const manuscripts = new Map();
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
  const timed = /^#{2,3} \d+:\d\d[–-]\d+:\d\d · /m.test(text);
  let chapter;
  let captionColumn = -1;
  for (const line of text.split(/\r?\n/)) {
    const heading = timed
      ? line.match(/^#{2,3} (\d+:\d\d[–-]\d+:\d\d) · (.+)$/)
      : line.match(/^## ()(.+)$/);
    if (heading) {
      chapter = { timing: heading[1], title: heading[2], narration: [], notes: [] };
      chapters.push(chapter);
      captionColumn = -1;
    } else if (timed && line.startsWith("## ")) {
      chapter = undefined;
    } else if (chapter && line.startsWith("> ")) {
      chapter.narration.push(line.slice(2));
    } else if (chapter) {
      chapter.notes.push(line);
      if (!line.startsWith("|")) {
        captionColumn = -1;
        continue;
      }
      const cells = line.slice(1, -1).split("|").map(cell => cell.trim());
      const header = cells.findIndex(cell => /^(Bild och )?Textskylt$/i.test(cell));
      if (header >= 0) {
        captionColumn = header;
      } else if (captionColumn >= 0 && !cells.every(cell => /^:?-+:?$/.test(cell))) {
        const caption = cells[captionColumn];
        const spoken = caption?.match(/\*([^*]+)\*\s*$/)?.[1] ?? caption;
        if (spoken) chapter.narration.push(spoken);
      }
    }
  }
  if (!chapters.length) return [{ timing: "", title: "Manus", narration: [], notes: text.split(/\r?\n/) }];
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
  return manuscripts.get(project?.id)?.[chapterIndex];
}

function chapterKey() {
  return project.id + ":" + chapterIndex;
}

function showChapter() {
  if (!currentChapter()) return;
  const chapter = currentChapter();
  ui.chapters.value = chapterIndex;
  ui.timing.textContent = chapter.timing;
  ui["chapter-title"].textContent = chapter.title;
  ui.sample.value = edits.get(chapterKey()) ?? chapter.narration.join("\n\n");
  ui.notes.textContent = chapter.notes.join("\n").trim().replaceAll("**", "");
  ui.production.hidden = !ui.notes.textContent;
  ui.production.open = !chapter.narration.length;
}

function showCatalog(projects) {
  const groups = new Map();
  for (const item of projects) {
    if (!groups.has(item.group)) {
      const group = document.createElement("section");
      group.className = "video-group";
      const heading = document.createElement("h3");
      heading.textContent = item.group;
      group.append(heading);
      groups.set(item.group, group);
      ui.videos.append(group);
    }
    const button = navButton(item.title, item.subtitle, false, () => {
      if (project !== item) selectChapter(item, 0);
    });
    button.dataset.film = item.id;
    groups.get(item.group).append(button);
  }
}

function showFilm() {
  for (const button of ui.videos.querySelectorAll("button")) {
    button.setAttribute("aria-current", String(button.dataset.film === project.id));
  }
  for (const [link, href] of [[ui.source, project.script], [ui.youtube, project.youtube]]) {
    link.hidden = !href;
    if (href) link.href = href;
    else link.removeAttribute("href");
  }
  ui.movie.pause();
  if (project.movie) ui.movie.src = project.movie;
  else ui.movie.removeAttribute("src");
  ui.movie.load();
  ui.movie.hidden = !project.movie;
  ui.movie.setAttribute("aria-label", project.title);
  const chapters = manuscripts.get(project.id);
  ui.chapters.replaceChildren(...chapters.map((chapter, index) =>
    new Option([chapter.timing, chapter.title].filter(Boolean).join(" · "), index)));
  ui["chapter-picker"].hidden = chapters.length < 2;
}

function selectChapter(nextProject, nextIndex) {
  stopSpeech();
  pauseOpenAI();
  clearSyntheticAudio();
  discardRecording();
  ui.status.textContent = "";
  const changedProject = project !== nextProject;
  project = nextProject;
  chapterIndex = nextIndex;
  if (changedProject) showFilm();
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
  const preferred = ui.voice.value || profiles[project?.id]?.voice;
  const placeholder = new Option(voices.length ? "Välj engelsk röst" : "Inga engelska röster tillgängliga", "");
  ui.voice.replaceChildren(placeholder, ...voices.map(voice =>
    new Option(voice.name + " · " + voice.lang + (voice.piperId ? " · " + voice.engine : voice.localService ? "" : " · nätverk"), voice.voiceURI)));
  const match = voices.find(voice => voice.voiceURI === preferred);
  // The house voice (Kokoro am_eric) when it is there, else the first local voice.
  const localDefault = voices.find(voice => voice.voiceURI === "kokoro:am_eric") ?? voices.find(voice => voice.localService);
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
  ui["openai-voice"].value = profile.openai?.voice === "cedar" ? "cedar" : "marin";
  ui["openai-direction"].value = profile.openai?.direction ?? openaiDirection;
  ui["openai-text"].value = profile.openai?.text ?? (project.voiceover ? samplePlateText : ui.sample.value.slice(0, 999));
  const preview = project.voiceover?.preview;
  ui["openai-video-box"].hidden = !preview;
  ui["openai-video-box"].open = false;
  setMediaSource(ui["openai-video"], preview);
  updateOpenAIAudio();
  ui["openai-status"].textContent = openaiHelp;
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
    openai: {
      voice: ui["openai-voice"].value,
      direction: ui["openai-direction"].value,
      text: ui["openai-text"].value,
    },
  };
}

function setMediaSource(player, source) {
  if (player.getAttribute("src") === (source ?? null)) return;
  player.pause();
  if (source) player.src = source;
  else player.removeAttribute("src");
  player.load();
}

function updateOpenAIAudio() {
  const player = ui["openai-audio"];
  const source = project?.voiceover?.[ui["openai-voice"].value];
  player.hidden = !source;
  ui["openai-examples"].hidden = !source && !project?.voiceover?.preview;
  player.setAttribute("aria-label", "Spela upp OpenAI-röstprovet med " + ui["openai-voice"].selectedOptions[0].text);
  setMediaSource(player, source);
}

function pauseOpenAI() {
  ui["openai-audio"].pause();
  ui["openai-video"].pause();
}

async function copyOpenAIText(field) {
  const input = ui[field];
  try {
    if (navigator.clipboard) await navigator.clipboard.writeText(input.value);
    else {
      input.focus();
      input.select();
      if (!document.execCommand("copy")) throw new Error("Clipboard unavailable");
    }
    const destination = field === "openai-direction" ? "Vibe" : "Script";
    ui["openai-status"].textContent = `Kopierat. Klistra in i ${destination} på OpenAI.fm.`;
  } catch {
    input.focus();
    input.select();
    ui["openai-status"].textContent = "Texten är markerad. Kopiera från fältet med Ctrl+C eller ⌘C.";
  }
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
  pauseOpenAI();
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
  pauseOpenAI();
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
ui.chapters.addEventListener("change", () => selectChapter(project, Number(ui.chapters.value)));
ui.reset.addEventListener("click", () => {
  edits.delete(chapterKey());
  showChapter();
});
ui.voice.addEventListener("change", showVoiceInfo);
ui["openai-voice"].addEventListener("change", updateOpenAIAudio);
for (const button of document.querySelectorAll("[data-copy]")) {
  button.addEventListener("click", () => copyOpenAIText(button.dataset.copy));
}
ui.movie.addEventListener("play", pauseOpenAI);
ui["openai-video-box"].addEventListener("toggle", () => {
  if (!ui["openai-video-box"].open) ui["openai-video"].pause();
});
for (const id of ["openai-audio", "openai-video"]) {
  ui[id].addEventListener("play", () => {
    ui[id === "openai-audio" ? "openai-video" : "openai-audio"].pause();
    ui.movie.pause();
    ui["own-audio"].pause();
    stopSpeech();
  });
}
for (const field of ["rate", "pitch", "pause"]) ui[field].addEventListener("input", updateSliders);
ui.listen.addEventListener("click", playSpeech);
ui.stop.addEventListener("click", () => {
  stopSpeech();
  ui.status.textContent = "Uppspelningen stoppades.";
});
ui.record.addEventListener("click", recordVoice);
ui.save.addEventListener("click", saveSettings);
ui.export.addEventListener("click", exportSettings);
ui["own-audio"].addEventListener("play", () => {
  stopSpeech();
  pauseOpenAI();
});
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
  pauseOpenAI();
  clearSyntheticAudio();
  discardRecording();
});

try {
  const catalog = await fetch("/api/films");
  if (!catalog.ok) throw new Error("Filmlistan kunde inte hämtas.");
  const projects = await catalog.json();
  if (!projects.length) throw new Error("Inga filmer hittades.");
  await Promise.all(projects.map(async item => {
    let chapters = [{ timing: "", title: item.title, narration: [], notes: [] }];
    if (item.script) {
      try {
        const response = await fetch(item.script);
        if (!response.ok) throw new Error("Manuset kunde inte hämtas.");
        chapters = parseManuscript(await response.text());
      } catch {
        chapters[0].notes.push("Manuset kunde inte hämtas.");
      }
    }
    manuscripts.set(item.id, chapters);
  }));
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
  showCatalog(projects);
  const film = new URLSearchParams(location.search).get("film");
  selectChapter(projects.find(item => item.id === film) ?? projects[0], 0);
} catch (error) {
  ui["chapter-title"].textContent = error.message;
  for (const action of ["listen", "record", "save", "export", "reset"]) ui[action].disabled = true;
}
