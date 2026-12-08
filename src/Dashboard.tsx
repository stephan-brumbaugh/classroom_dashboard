"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";

type ContentLink = { label: string; url: string };
type WeekType = "purple" | "white" | "no-school";
type SoundEvent = "fiveMinute" | "timerEnd";
type SoundChoice =
  | "softChime"
  | "twoNote"
  | "bell"
  | "woodBlock"
  | "custom"
  | "off";
type SoundSettings = Record<SoundEvent, SoundChoice>;
type SoundFileNames = Record<SoundEvent, string>;
type DashboardRow = {
  date: string;
  course: string;
  start: string;
  end: string;
  message: string;
  agenda: string[];
  contentUrl: string;
  contentLinks: ContentLink[];
  musicUrl: string;
  countdownLabel: string;
  countdownDate: string;
  weekType: string;
};
type TextSizes = {
  marquee: number;
  agenda: number;
  materials: number;
  timer: number;
  countdown: number;
  audio: number;
};
const defaultTextSizes: TextSizes = {
  marquee: 22,
  agenda: 14,
  materials: 13,
  timer: 54,
  countdown: 64,
  audio: 14,
};
const defaultSoundSettings: SoundSettings = {
  fiveMinute: "softChime",
  timerEnd: "twoNote",
};
const soundOptions: { value: SoundChoice; label: string }[] = [
  { value: "softChime", label: "Soft chime" },
  { value: "twoNote", label: "Two-note chime" },
  { value: "bell", label: "Gentle bell" },
  { value: "woodBlock", label: "Wood block" },
  { value: "custom", label: "Uploaded sound" },
  { value: "off", label: "No sound" },
];
const sizeControls: {
  key: keyof TextSizes;
  label: string;
  min: number;
  max: number;
}[] = [
  { key: "marquee", label: "Header marquee", min: 16, max: 44 },
  { key: "agenda", label: "Agenda & learning targets", min: 10, max: 24 },
  { key: "materials", label: "Lesson materials", min: 10, max: 22 },
  { key: "timer", label: "Timer", min: 30, max: 76 },
  { key: "countdown", label: "Countdown", min: 34, max: 84 },
  { key: "audio", label: "Classroom audio", min: 10, max: 22 },
];
const demo: DashboardRow = {
  date: "TODAY",
  course: "CAD & Architectural Design",
  start: "13:32",
  end: "14:50",
  message:
    "Today: Basic House Designs • Please begin with the posted learning targets",
  agenda: [
    "Install or open Chief Architect",
    "Identify four basic house designs",
    "Compare advantages and disadvantages",
    "Explain split-level variations",
  ],
  contentUrl: "",
  contentLinks: [],
  musicUrl: "",
  countdownLabel: "Senior Capstone Showcase",
  countdownDate: "2027-05-14",
  weekType: "purple",
};

function csvRows(text: string) {
  const rows: string[][] = [];
  let row: string[] = [],
    field = "",
    quote = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"' && text[i + 1] === '"' && quote) {
      field += '"';
      i++;
    } else if (c === '"') quote = !quote;
    else if (c === "," && !quote) {
      row.push(field);
      field = "";
    } else if ((c === "\n" || c === "\r") && !quote) {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      if (row.some(Boolean)) rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  const headers = rows.shift()?.map((h) => h.trim().toLowerCase()) ?? [];
  return rows.map((values) =>
    Object.fromEntries(headers.map((h, i) => [h, values[i]?.trim() ?? ""])),
  );
}
function toEmbed(raw: string) {
  if (!raw) return "";
  try {
    const url = new URL(raw);
    if (
      url.hostname.includes("docs.google.com") &&
      url.pathname.includes("/presentation/")
    )
      return raw
        .replace(/\/edit.*$/, "/embed?start=false&loop=false&delayms=3000")
        .replace(/\/view.*$/, "/embed?start=false&loop=false&delayms=3000");
    if (url.hostname === "drive.google.com") {
      const fileId =
        url.pathname.match(/^\/file\/d\/([^/]+)/)?.[1] ||
        url.searchParams.get("id");
      if (fileId)
        return `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`;
    }
    if (url.hostname.includes("youtube.com") && url.pathname === "/watch")
      return `https://www.youtube.com/embed/${url.searchParams.get("v")}`;
    if (url.hostname === "youtu.be")
      return `https://www.youtube.com/embed/${url.pathname.slice(1)}`;
    return raw;
  } catch {
    return "";
  }
}
function todayKey() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}
function secondsSinceMidnight(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  return get("hour") * 3600 + get("minute") * 60 + get("second");
}
function timeSeconds(value: string) {
  const [h = 0, m = 0] = value.split(":").map(Number);
  return h * 3600 + m * 60;
}
function formatDuration(total: number) {
  const value = Math.max(0, Math.floor(total));
  const h = Math.floor(value / 3600),
    m = Math.floor((value % 3600) / 60),
    s = value % 60;
  return h
    ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
    : `${m}:${String(s).padStart(2, "0")}`;
}
function parseContentLinks(value: string): ContentLink[] {
  return value
    .split("|")
    .map((item, index) => {
      const labeled = item.trim().match(/^(.*?)\s*:\s*:?\s*(https?:\/\/.*)$/i);
      const label = labeled?.[1]?.trim() || `Resource ${index + 1}`;
      const url = (labeled?.[2] || item).trim();
      return { label, url };
    })
    .filter((item) => item.url);
}
function isAgendaSubitem(item: string) {
  return /^>\s*/.test(item);
}
function agendaText(item: string) {
  return item.replace(/^>\s*/, "");
}
function scheduleKey(row: DashboardRow, today: string) {
  const date = row.date.toUpperCase() === "TODAY" ? today : row.date;
  const numericDate = Number(date.replace(/-/g, ""));
  return Number.isFinite(numericDate)
    ? numericDate * 86400 + timeSeconds(row.start)
    : Number.POSITIVE_INFINITY;
}
function scheduleRowKey(row: DashboardRow) {
  return `${row.date}|${row.start}|${row.end}|${row.course}`;
}
function currentFridayKey() {
  const today = todayKey(),
    date = new Date(`${today}T12:00:00Z`),
    day = date.getUTCDay(),
    daysToFriday = 5 - (day === 0 ? 7 : day);
  date.setUTCDate(date.getUTCDate() + daysToFriday);
  return date.toISOString().slice(0, 10);
}
function normalizeWeekType(value: string): WeekType | null {
  const text = value.trim().toLowerCase();
  if (
    text.includes("no school") ||
    text.includes("no-school") ||
    text.includes("green")
  )
    return "no-school";
  if (text.includes("purple")) return "purple";
  if (text.includes("white") || text.includes("blue")) return "white";
  return null;
}
function getWeekType(rows: DashboardRow[]): WeekType {
  const friday = currentFridayKey(),
    fridayRows = rows.filter(
      (row) =>
        row.date === friday ||
        (row.date.toUpperCase() === "TODAY" && friday === todayKey()),
    ),
    override = fridayRows
      .map((row) => normalizeWeekType(row.weekType))
      .find((value): value is WeekType => value !== null);
  if (override) return override;
  if (!fridayRows.length) return "no-school";
  const courses = fridayRows.map((row) => row.course.toLowerCase());
  if (
    courses.some(
      (course) =>
        course.includes("game design") ||
        course.includes("capstone") ||
        course.includes("robotics"),
    )
  )
    return "white";
  if (
    courses.some(
      (course) => course.includes("wood") || course.includes("architecture"),
    )
  )
    return "purple";
  return "no-school";
}

function openSoundDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = window.indexedDB.open("classroom-dashboard-sounds", 1);
    request.onerror = () => reject(request.error);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains("sounds"))
        request.result.createObjectStore("sounds");
    };
    request.onsuccess = () => resolve(request.result);
  });
}

async function saveCustomSound(kind: SoundEvent, file: File) {
  const database = await openSoundDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction("sounds", "readwrite");
    transaction.objectStore("sounds").put(
      {
        blob: file,
        name: file.name,
        type: file.type,
        updatedAt: Date.now(),
      },
      kind,
    );
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
  database.close();
}

async function readCustomSound(kind: SoundEvent) {
  const database = await openSoundDatabase();
  const result = await new Promise<
    { blob: Blob; name: string; type: string; updatedAt: number } | undefined
  >((resolve, reject) => {
    const request = database
      .transaction("sounds", "readonly")
      .objectStore("sounds")
      .get(kind);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  database.close();
  return result ?? null;
}

function playBuiltInSound(context: AudioContext, sound: SoundChoice) {
  const start = context.currentTime + 0.025;
  const tone = (
    frequency: number,
    offset: number,
    duration: number,
    volume: number,
    type: OscillatorType = "sine",
  ) => {
    const oscillator = context.createOscillator(),
      gain = context.createGain(),
      toneStart = start + offset;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, toneStart);
    gain.gain.setValueAtTime(0.0001, toneStart);
    gain.gain.exponentialRampToValueAtTime(volume, toneStart + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, toneStart + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(toneStart);
    oscillator.stop(toneStart + duration);
  };

  if (sound === "twoNote") {
    tone(523.25, 0, 0.42, 0.045);
    tone(659.25, 0.2, 0.52, 0.045);
  } else if (sound === "bell") {
    tone(783.99, 0, 0.75, 0.035, "triangle");
    tone(1174.66, 0, 0.58, 0.018);
  } else if (sound === "woodBlock") {
    tone(659.25, 0, 0.13, 0.04, "square");
    tone(587.33, 0.18, 0.13, 0.035, "square");
  } else {
    tone(659.25, 0, 0.48, 0.035);
    tone(880, 0.16, 0.58, 0.025);
  }
}

// Local-file and managed browsers may deny persistent storage. Keep the
// dashboard usable for this session when saving settings is unavailable.
const sessionSettings = new Map<string, string>();
function readSetting(key: string) {
  try { return window.localStorage.getItem(key) ?? sessionSettings.get(key) ?? null; }
  catch { return sessionSettings.get(key) ?? null; }
}
function writeSetting(key: string, value: string) {
  sessionSettings.set(key, value);
  try { window.localStorage.setItem(key, value); }
  catch { /* The current session continues without persistent settings. */ }
}

export default function Home() {
  const [now, setNow] = useState(new Date()),
    [rows, setRows] = useState<DashboardRow[]>([demo]),
    [sheetUrl, setSheetUrl] = useState(""),
    [settings, setSettings] = useState(false),
    [status, setStatus] = useState("Sample schedule is showing"),
    [checked, setChecked] = useState<boolean[]>([]),
    [timer, setTimer] = useState(15 * 60),
    [timerInput, setTimerInput] = useState(15),
    [running, setRunning] = useState(false),
    [selectedContentUrl, setSelectedContentUrl] = useState(""),
    [showAgenda, setShowAgenda] = useState(!demo.contentUrl),
    [textSizes, setTextSizes] = useState<TextSizes>(defaultTextSizes),
    [sizesReady, setSizesReady] = useState(false),
    [soundSettings, setSoundSettings] =
      useState<SoundSettings>(defaultSoundSettings),
    [soundFileNames, setSoundFileNames] = useState<SoundFileNames>({
      fiveMinute: "",
      timerEnd: "",
    }),
    [soundsReady, setSoundsReady] = useState(false),
    [soundStatus, setSoundStatus] = useState(""),
    [manualSlotKey, setManualSlotKey] = useState<string | null>(null),
    [sidebar, setSidebar] = useState<"auto" | "hidden" | "shown">("auto"),
    [narrowWindow, setNarrowWindow] = useState(false);
  const sidebarHidden = sidebar === "hidden" || (sidebar === "auto" && narrowWindow);

  useEffect(() => {
    const narrow = window.matchMedia("(max-width: 1000px)");
    const update = () => {
      setNarrowWindow(narrow.matches);
      setSidebar("auto");
    };
    update();
    if (narrow.addEventListener) {
      narrow.addEventListener("change", update);
      return () => narrow.removeEventListener("change", update);
    }
    narrow.addListener(update);
    return () => narrow.removeListener(update);
  }, []);

  useEffect(() => {
    if (sidebarHidden) window.scrollTo(0, 0);
  }, [sidebarHidden]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const customSoundBuffersRef = useRef<
    Partial<Record<SoundEvent, AudioBuffer>>
  >({});
  const fiveMinuteAlertsRef = useRef(new Set<string>());
  const fiveMinutePendingRef = useRef(new Set<string>());

  async function prepareAudio() {
    if (!audioContextRef.current)
      audioContextRef.current = new AudioContext();
    if (audioContextRef.current.state === "suspended")
      await audioContextRef.current.resume();
    return audioContextRef.current;
  }

  async function playConfiguredSound(kind: SoundEvent) {
    const choice = soundSettings[kind];
    if (choice === "off") return "off" as const;
    try {
      const context = await prepareAudio();
      if (choice === "custom") {
        let buffer = customSoundBuffersRef.current[kind];
        if (!buffer) {
          const savedSound = await readCustomSound(kind);
          if (savedSound) {
            buffer = await context.decodeAudioData(
              await savedSound.blob.arrayBuffer(),
            );
            customSoundBuffersRef.current[kind] = buffer;
          }
        }
        if (buffer) {
          const source = context.createBufferSource(),
            gain = context.createGain();
          source.buffer = buffer;
          gain.gain.value = 0.28;
          source.connect(gain);
          gain.connect(context.destination);
          source.start();
          return "played" as const;
        }
        playBuiltInSound(context, "softChime");
        return "fallback" as const;
      }
      playBuiltInSound(context, choice);
      return "played" as const;
    } catch {
      return "failed" as const;
    }
  }

  async function previewConfiguredSound(kind: SoundEvent) {
    const result = await playConfiguredSound(kind);
    if (result === "off")
      setSoundStatus("That alert is currently set to no sound.");
    else if (result === "fallback")
      setSoundStatus("Upload a custom sound first. Playing a soft chime.");
    else if (result === "failed")
      setSoundStatus(
        "The browser could not play that sound. Try a WAV or MP3 file.",
      );
    else setSoundStatus("Sound preview played.");
  }

  async function handleSoundUpload(kind: SoundEvent, file: File) {
    if (file.size > 10 * 1024 * 1024) {
      setSoundStatus("Please choose an audio file smaller than 10 MB.");
      return;
    }
    try {
      await saveCustomSound(kind, file);
      delete customSoundBuffersRef.current[kind];
      setSoundFileNames((current) => ({ ...current, [kind]: file.name }));
      setSoundSettings((current) => ({ ...current, [kind]: "custom" }));
      setSoundStatus(`${file.name} is saved for this alert.`);
    } catch {
      setSoundStatus("That audio file could not be saved in this browser.");
    }
  }

  useEffect(() => {
    const clockId = window.setInterval(() => setNow(new Date()), 1000);
    const saved = readSetting("classroom-sheet-url"),
      savedSizes = readSetting("classroom-text-sizes"),
      savedSounds = readSetting("classroom-sound-settings");
    if (savedSizes) {
      try {
        setTextSizes({ ...defaultTextSizes, ...JSON.parse(savedSizes) });
      } catch {
        setTextSizes(defaultTextSizes);
      }
    }
    if (savedSounds) {
      try {
        setSoundSettings({
          ...defaultSoundSettings,
          ...JSON.parse(savedSounds),
        });
      } catch {
        setSoundSettings(defaultSoundSettings);
      }
    }
    setSizesReady(true);
    setSoundsReady(true);
    void Promise.all([
      readCustomSound("fiveMinute"),
      readCustomSound("timerEnd"),
    ])
      .then(([fiveMinute, timerEnd]) =>
        setSoundFileNames({
          fiveMinute: fiveMinute?.name ?? "",
          timerEnd: timerEnd?.name ?? "",
        }),
      )
      .catch(() => undefined);
    let refreshId: number | undefined;
    if (saved) {
      setSheetUrl(saved);
      void loadSheet(saved);
      refreshId = window.setInterval(() => void loadSheet(saved), 60000);
    }
    return () => {
      window.clearInterval(clockId);
      if (refreshId) window.clearInterval(refreshId);
    };
  }, []);
  useEffect(() => {
    if (sizesReady)
      writeSetting(
        "classroom-text-sizes",
        JSON.stringify(textSizes),
      );
  }, [textSizes, sizesReady]);
  useEffect(() => {
    if (soundsReady)
      writeSetting(
        "classroom-sound-settings",
        JSON.stringify(soundSettings),
      );
  }, [soundSettings, soundsReady]);
  useEffect(() => {
    const unlockAudio = () => void prepareAudio();
    document.addEventListener("pointerdown", unlockAudio);
    return () => document.removeEventListener("pointerdown", unlockAudio);
  }, []);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(
      () => setTimer((v) => (v > 0 ? v - 1 : 0)),
      1000,
    );
    return () => window.clearInterval(id);
  }, [running]);
  useEffect(() => {
    if (timer !== 0 || !running) return;
    void playConfiguredSound("timerEnd");
    setRunning(false);
  }, [timer, running]);
  const { active, orderedRows, automaticActive } = useMemo(() => {
    const today = todayKey(),
      current = secondsSinceMidnight(now),
      todayRows = rows.filter(
        (r) => r.date === today || r.date.toUpperCase() === "TODAY",
      ),
      currentRow = todayRows.find(
        (r) => current >= timeSeconds(r.start) && current <= timeSeconds(r.end),
      ),
      ordered = [...rows].sort(
        (a, b) => scheduleKey(a, today) - scheduleKey(b, today),
      );
    const nowScheduleKey = Number(today.replace(/-/g, "")) * 86400 + current;
    const automatic =
      currentRow ??
      ordered.find((r) => scheduleKey(r, today) > nowScheduleKey) ??
      ordered.at(-1) ??
      demo;
    const manual = manualSlotKey
      ? ordered.find((row) => scheduleRowKey(row) === manualSlotKey)
      : null;
    return {
      active: manual ?? automatic,
      orderedRows: ordered,
      automaticActive: automatic,
    };
  }, [rows, now, manualSlotKey]);
  const activeSlotIndex = orderedRows.findIndex(
    (row) => scheduleRowKey(row) === scheduleRowKey(active),
  );
  const showingCurrentSlot = manualSlotKey === null;

  function moveScheduleSlot(direction: -1 | 1) {
    const baseIndex = manualSlotKey
      ? activeSlotIndex
      : orderedRows.findIndex(
          (row) => scheduleRowKey(row) === scheduleRowKey(automaticActive),
        );
    const nextIndex = Math.min(
      orderedRows.length - 1,
      Math.max(0, baseIndex + direction),
    );
    const nextRow = orderedRows[nextIndex];
    if (nextRow) setManualSlotKey(scheduleRowKey(nextRow));
  }
  useEffect(
    () => setChecked(active.agenda.map(() => false)),
    [active.course, active.date, active.agenda.length],
  );
  useEffect(() => {
    setSelectedContentUrl(active.contentUrl);
    setShowAgenda(!active.contentUrl);
  }, [active.course, active.date, active.start, active.contentUrl]);
  async function loadSheet(url = sheetUrl) {
    if (!url) {
      setStatus("Paste a published CSV link first");
      return;
    }
    setStatus("Loading schedule…");
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) throw new Error();
      const parsed = csvRows(await response.text()).map((r) => ({
        date: r.date || "TODAY",
        course: r.course || "Class",
        start: r.start || "00:00",
        end: r.end || "23:59",
        message: r.message || "",
        agenda: (r.agenda || "")
          .split("|")
          .map((x) => x.trim())
          .filter(Boolean),
        contentUrl: r.contenturl || r.content || "",
        contentLinks: parseContentLinks(r.contentlinks || r.resources || ""),
        musicUrl: r.musicurl || r.music || "",
        countdownLabel: r.countdownlabel || "",
        countdownDate: r.countdowndate || "",
        weekType: r.weektype || r.fridaytype || "",
      }));
      if (!parsed.length) throw new Error();
      setRows(parsed);
      writeSetting("classroom-sheet-url", url);
      setStatus(
        `Schedule updated at ${new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date())}`,
      );
    } catch {
      setStatus("Could not read that CSV link");
    }
  }
  const materials = useMemo(() => {
      const links = [
        ...(active.contentUrl
          ? [{ label: "Main Content", url: active.contentUrl }]
          : []),
        ...active.contentLinks,
      ];
      return links.filter(
        (item, index) =>
          links.findIndex((other) => other.url === item.url) === index,
      );
    }, [active.contentUrl, active.contentLinks]),
    classRemaining = timeSeconds(active.end) - secondsSinceMidnight(now),
    countdownDays = active.countdownDate
      ? Math.max(
          0,
          Math.ceil(
            (new Date(`${active.countdownDate}T00:00:00`).getTime() -
              now.getTime()) /
              86400000,
          ),
        )
      : null,
    weekType = getWeekType(rows),
    weekLabel =
      weekType === "purple"
        ? "Purple Week"
        : weekType === "white"
          ? "White Week"
          : "No School Friday",
    currentContentUrl = selectedContentUrl || active.contentUrl,
    content = toEmbed(currentContentUrl);
  useEffect(() => {
    const currentSeconds = secondsSinceMidnight(now),
      date = todayKey(),
      isCurrentClass =
        (active.date === date || active.date.toUpperCase() === "TODAY") &&
        currentSeconds >= timeSeconds(active.start) &&
        currentSeconds <= timeSeconds(active.end),
      alertKey = `${date}|${active.start}|${active.end}|${active.course}`;
    if (
      isCurrentClass &&
      classRemaining <= 300 &&
      classRemaining > 0 &&
      audioContextRef.current?.state === "running" &&
      !fiveMinuteAlertsRef.current.has(alertKey) &&
      !fiveMinutePendingRef.current.has(alertKey)
    ) {
      fiveMinutePendingRef.current.add(alertKey);
      void playConfiguredSound("fiveMinute")
        .then((result) => {
          if (result !== "failed") fiveMinuteAlertsRef.current.add(alertKey);
        })
        .finally(() => fiveMinutePendingRef.current.delete(alertKey));
    }
  }, [
    active.course,
    active.date,
    active.end,
    active.start,
    classRemaining,
  ]);
  const dashboardStyle = {
    "--marquee-size": `${textSizes.marquee}px`,
    "--agenda-size": `${textSizes.agenda}px`,
    "--materials-size": `${textSizes.materials}px`,
    "--timer-size": `${textSizes.timer}px`,
    "--countdown-size": `${textSizes.countdown}px`,
    "--audio-size": `${textSizes.audio}px`,
  } as CSSProperties;
  return (
    <main className={`dashboard-shell${sidebarHidden ? " sidebar-hidden" : ""}`} style={dashboardStyle}>
      <header className="topbar">
        <button
          className="slot-nav-button previous"
          type="button"
          aria-label="Show previous scheduled time slot"
          title="Previous time slot"
          disabled={activeSlotIndex <= 0}
          onClick={() => moveScheduleSlot(-1)}
        >
          &#8249;
        </button>
        <section className="course-block">
          <span>NOW SHOWING</span>
          <h1>{active.course}</h1>
        </section>
        <section className="marquee-block" aria-label="Daily message">
          <div className="marquee-track">
            {active.message || "Welcome — your daily message will appear here"}
          </div>
          <p>
            {new Intl.DateTimeFormat("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            }).format(now)}
          </p>
        </section>
        <section
          className="clock-block"
          aria-label="Current time and class time remaining"
        >
          <div className="clock-stat">
            <span>CURRENT TIME</span>
            <strong>
              {new Intl.DateTimeFormat("en-US", {
                hour: "numeric",
                minute: "2-digit",
              }).format(now)}
            </strong>
          </div>
          <div className="clock-stat">
            <span>CLASS TIME LEFT</span>
            <strong>{formatDuration(classRemaining)}</strong>
          </div>
        </section>
        <button
          className="slot-now-button"
          type="button"
          aria-label="Return to the current scheduled time slot"
          title="Return to now"
          disabled={showingCurrentSlot}
          onClick={() => setManualSlotKey(null)}
        >
          Now
        </button>
        <button
          className="slot-nav-button next"
          type="button"
          aria-label="Show next scheduled time slot"
          title="Next time slot"
          disabled={activeSlotIndex < 0 || activeSlotIndex >= orderedRows.length - 1}
          onClick={() => moveScheduleSlot(1)}
        >
          &#8250;
        </button>
      </header>
      <div className="main-grid">
        <button
          className="sidebar-toggle"
          type="button"
          aria-controls="dashboard-sidebar"
          aria-expanded={!sidebarHidden}
          aria-label={sidebarHidden ? "Show sidebar" : "Hide sidebar"}
          title={sidebarHidden ? "Show sidebar" : "Hide sidebar"}
          onClick={() => setSidebar(sidebarHidden ? "shown" : "hidden")}
        />
        <aside
          id="dashboard-sidebar"
          className={`left-column${sidebar === "shown" ? " sidebar-revealed" : ""}`}
          hidden={sidebarHidden}
        >
          <section className="panel agenda-panel">
            <div className="panel-heading">
              <span>01</span>
              <h2>Agenda & Learning Targets</h2>
            </div>
            <div className="agenda-list">
              {active.agenda.map((item, i) => (
                <label
                  className={`${checked[i] ? "done " : ""}${isAgendaSubitem(item) ? "subitem" : ""}`}
                  key={`${item}-${i}`}
                >
                  <input
                    type="checkbox"
                    checked={!!checked[i]}
                    onChange={() =>
                      setChecked((all) =>
                        all.map((v, index) => (index === i ? !v : v)),
                      )
                    }
                  />
                  <span className="checkmark">✓</span>
                  <b>{agendaText(item)}</b>
                </label>
              ))}
            </div>
          </section>
          <section className="panel materials-panel">
            <div className="panel-heading">
              <span>02</span>
              <h2>Lesson Materials</h2>
            </div>
            {materials.length ? (
              <div className="materials-list">
                {materials.map((item) => (
                  <button
                    className={currentContentUrl === item.url ? "active" : ""}
                    key={`${item.label}-${item.url}`}
                    onClick={() => {
                      setSelectedContentUrl(item.url);
                      setShowAgenda(false);
                    }}
                    title={item.label}
                  >
                    <span>›</span>
                    <b>{item.label}</b>
                  </button>
                ))}
              </div>
            ) : (
              <div className="empty-mini">
                Add labeled links in the contentLinks column.
              </div>
            )}
          </section>
          <div className="tools-row">
            <section className="panel timer-panel">
              <div className="panel-heading">
                <span>03</span>
                <h2>Timer</h2>
              </div>
              <div className={`timer-display ${timer === 0 ? "finished" : ""}`}>
                {formatDuration(timer)}
              </div>
              <div className="timer-controls">
                <button
                  onClick={() => {
                    void prepareAudio();
                    setRunning((v) => !v);
                  }}
                >
                  {running ? "Pause" : "Start"}
                </button>
                <button
                  onClick={() => {
                    setTimer(timerInput * 60);
                    setRunning(false);
                  }}
                >
                  Reset
                </button>
              </div>
              <label className="minute-input">
                <span>Minutes</span>
                <input
                  type="number"
                  min="1"
                  max="240"
                  value={timerInput}
                  onChange={(e) => setTimerInput(Number(e.target.value))}
                />
              </label>
            </section>
            <section className="panel countdown-panel">
              <div className="countdown-content">
                <div className="panel-heading">
                  <span>04</span>
                  <h2>Countdown</h2>
                </div>
                {countdownDays !== null ? (
                  <div className="countdown-value">
                    <strong>{countdownDays}</strong>
                    <span>days until</span>
                    <b>{active.countdownLabel || active.countdownDate}</b>
                  </div>
                ) : (
                  <div className="empty-mini">
                    Add a countdown date in the sheet.
                  </div>
                )}
              </div>
              <div className={`week-status ${weekType}`}>
                <small>FRIDAY ROTATION</small>
                <strong>{weekLabel}</strong>
              </div>
            </section>
          </div>
          <section className="panel music-panel">
            <div className="panel-heading">
              <span>05</span>
              <h2>Classroom Audio</h2>
            </div>
            {active.musicUrl ? (
              <div className="music-launcher">
                <button
                  onClick={() =>
                    window.open(
                      active.musicUrl,
                      "_blank",
                      "noopener,noreferrer",
                    )
                  }
                >
                  <span aria-hidden="true">▶</span>
                  <b>Open in YouTube Music</b>
                  <small>Opens in a separate tab</small>
                </button>
              </div>
            ) : (
              <div className="empty-mini">
                <b>Audio area ready</b>
                <span>Add a YouTube Music playlist link in the sheet.</span>
              </div>
            )}
          </section>
          <button className="settings-button" onClick={() => setSettings(true)}>
            Dashboard setup
          </button>
        </aside>
        <section className="panel content-panel">
          <div className="content-heading">
            <div>
              <span>DAILY CONTENT</span>
              <h2>
                {showAgenda ? "Agenda & Learning Targets" : "Presentation & Resources"}
              </h2>
            </div>
            <div className="content-actions">
              <button
                className={showAgenda ? "active" : ""}
                onClick={() => setShowAgenda(true)}
              >
                View Agenda
              </button>
              {showAgenda && content && (
                <button onClick={() => setShowAgenda(false)}>
                  Show Content
                </button>
              )}
              {!showAgenda && content && (
                <button
                  onClick={() => window.open(currentContentUrl, "_blank")}
                >
                  Open separately ↗
                </button>
              )}
            </div>
          </div>
          {showAgenda ? (
            <div className="content-agenda">
              {active.agenda.length ? (
                <div className="content-agenda-list">
                  {active.agenda.map((item, i) => (
                    <label
                      className={`${checked[i] ? "done " : ""}${isAgendaSubitem(item) ? "subitem" : ""}`}
                      key={`large-${item}-${i}`}
                    >
                      <input
                        type="checkbox"
                        checked={!!checked[i]}
                        onChange={() =>
                          setChecked((all) =>
                            all.map((value, index) =>
                              index === i ? !value : value,
                            ),
                          )
                        }
                      />
                      <span className="large-checkmark">✓</span>
                      <b>{agendaText(item)}</b>
                    </label>
                  ))}
                </div>
              ) : (
                <div className="content-agenda-empty">
                  <h3>No agenda has been added yet</h3>
                  <p>Add agenda items in the spreadsheet for this class.</p>
                </div>
              )}
            </div>
          ) : content ? (
            <iframe
              src={content}
              title="Daily classroom content"
              allow="autoplay; fullscreen"
            />
          ) : (
            <div className="content-empty">
              <div className="screen-icon">▱</div>
              <h3>Your daily content appears here</h3>
              <p>
                Add a Google Slides, web page, YouTube, or other embeddable link
                to the spreadsheet.
              </p>
              <button onClick={() => setSettings(true)}>
                Connect your spreadsheet
              </button>
            </div>
          )}
        </section>
      </div>
      {settings && (
        <div className="modal-backdrop" onMouseDown={() => setSettings(false)}>
          <section
            className="setup-modal"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <button className="modal-close" onClick={() => setSettings(false)}>
              ×
            </button>
            <p className="eyebrow">DASHBOARD SETUP</p>
            <h2>Dashboard settings</h2>
            <p>
              Connect the published schedule and adjust dashboard text sizes.
              These settings are saved in this browser.
            </p>
            <label>
              <span>Published CSV link</span>
              <input
                value={sheetUrl}
                onChange={(e) => setSheetUrl(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/.../pub?output=csv"
              />
            </label>
            <div className="modal-actions">
              <button onClick={() => void loadSheet()}>
                Save & load schedule
              </button>
              <button className="secondary" onClick={() => void loadSheet()}>
                Refresh now
              </button>
            </div>
            <div className="text-size-settings">
              <div className="settings-subheading">
                <b>Dashboard text sizes</b>
                <button onClick={() => setTextSizes(defaultTextSizes)}>
                  Reset sizes
                </button>
              </div>
              {sizeControls.map((control) => (
                <label key={control.key}>
                  <span>
                    {control.label}
                    <b>{textSizes[control.key]} px</b>
                  </span>
                  <input
                    type="range"
                    min={control.min}
                    max={control.max}
                    value={textSizes[control.key]}
                    onChange={(e) =>
                      setTextSizes((current) => ({
                        ...current,
                        [control.key]: Number(e.target.value),
                      }))
                    }
                  />
                </label>
              ))}
            </div>
            <div className="sound-settings">
              <div className="settings-subheading">
                <b>Alert sounds</b>
              </div>
              <p>
                Choose a built-in sound or upload your own. Uploaded sounds stay
                in this browser.
              </p>
              {(
                [
                  {
                    key: "fiveMinute" as const,
                    label: "Five minutes left in class",
                  },
                  {
                    key: "timerEnd" as const,
                    label: "Timer finished",
                  },
                ] as const
              ).map((control) => (
                <div className="sound-setting" key={control.key}>
                  <b>{control.label}</b>
                  <div className="sound-choice-row">
                    <select
                      aria-label={`${control.label} sound`}
                      value={soundSettings[control.key]}
                      onChange={(event) =>
                        setSoundSettings((current) => ({
                          ...current,
                          [control.key]: event.target.value as SoundChoice,
                        }))
                      }
                    >
                      {soundOptions.map((option) => (
                        <option value={option.value} key={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => void previewConfiguredSound(control.key)}
                    >
                      Test
                    </button>
                  </div>
                  <label className="sound-upload">
                    <span>Upload a custom sound</span>
                    <input
                      type="file"
                      accept="audio/*,.mp3,.wav,.m4a,.ogg,.aac"
                      onChange={(event) => {
                        const file = event.currentTarget.files?.[0];
                        if (file) void handleSoundUpload(control.key, file);
                        event.currentTarget.value = "";
                      }}
                    />
                  </label>
                  {soundFileNames[control.key] && (
                    <small>
                      Saved custom sound: {soundFileNames[control.key]}
                    </small>
                  )}
                </div>
              ))}
              <small className="sound-note">
                Open Dashboard setup or click anywhere on the dashboard once
                after loading so the browser can enable alert sounds.
              </small>
              {soundStatus && (
                <p className="sound-status" role="status">
                  {soundStatus}
                </p>
              )}
            </div>
            <div className="sheet-format">
              <b>Spreadsheet columns</b>
              <code>
                date, course, start, end, message, agenda, contentUrl,
                contentLinks, musicUrl, countdownLabel, countdownDate
              </code>
              <small>Agenda: Item 1 | Item 2 | Item 3</small>
              <small>
                Content links: Slideshow: https://... | Canvas Page: https://...
              </small>
            </div>
            <p className="status">{status}</p>
          </section>
        </div>
      )}
    </main>
  );
}
