import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// ---- tweak these ----
const USER = "mirage";
const HOST = "site";
const GRUB_MS = 1000;    // how long the GRUB menu shows
const LOG_MS = 1500;    // how long the log phase takes, pauses included
const LOG_LINES = 450;  // more lines = denser flood
const PAUSE_COUNT = 6;  // how many times the log stalls on a "slow process"
const PAUSE_CHOICES = [50, 80, 120, 180, 260]; // stall lengths in ms
const SLOW = ["Network Manager Wait Online", "Steam Sync Timer", "Display Manager", "Package Cache Update", "Bluetooth Service"];
const MAX_LINES = 90;   // keeps the page light while lines fly by
const GRUB_ENTRIES = ["mirage-os", "Advanced options for mirage-os", "UEFI Firmware Settings"];

const FUNCS = [
  "initTheme()", "renderAll()", "renderGames()", "renderBooks()", "renderMusic()",
  "initScroll()", "initNav()", "initCursor()", "initMagnetic()", "mostCommon()",
  "goToPanel()", "getActiveIndex()", "gsap.matchMedia()", "ScrollTrigger.refresh()",
  "quickTo()", "showBook()", "loadJSON(games)", "loadJSON(books)", "loadJSON(music)",
];
const KERNEL = [
  "random: crng init done",
  "acpi: PCI Root Bridge [PCI0]",
  "usb 1-1: new high-speed USB device",
  "NET: Registered PF_INET protocol family",
  "EXT4-fs (nvme0n1p2): mounted filesystem",
  "snd_hda_intel: bound to audio controller",
  "nvidia: loading out-of-tree module",
  "amdgpu: initializing display engine",
  "input: AT Translated Set 2 keyboard",
  "Bluetooth: HCI device registered",
  "clocksource: tsc: mask: 0xffffffffffffffff",
  "Freeing unused kernel image memory",
];
const SERVICES = [
  "Network Manager", "Audio Server", "Display Manager", "Cursor Service",
  "Theme Daemon", "Scroll Snap Daemon", "Steam Sync Timer", "Corner Nav Service",
  "Journal Service", "Login Service", "Bluetooth Service", "Time Synchronization",
];
// ---------------------

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const frame = () => new Promise((r) => requestAnimationFrame(r));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const store = {
  get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} },
};

export async function runBoot() {
  const forced = new URLSearchParams(location.search).has("boot");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced && !forced) return;

  const root = document.documentElement;
  root.style.overflow = "hidden"; // no scrolling underneath while booting

  const boot = document.createElement("div");
  boot.id = "boot";
  boot.innerHTML = `
    <button id="boot-skip" type="button">skip [Esc]</button>
    <div id="boot-screen"></div>`;
  document.body.append(boot);
  const screen = boot.querySelector("#boot-screen");

  let cancelled = false;

  const onKey = (e) => { if (e.key === "Escape") finish(); };

  function finish() {
    if (cancelled) return;
    cancelled = true;
    store.set("boot-seen", "1");
    window.removeEventListener("keydown", onKey);
    gsap.to(boot, {
      opacity: 0,
      duration: 0.35,
      onComplete: () => {
        boot.remove();
        root.style.overflow = "";
        ScrollTrigger.refresh();
      },
    });
  }

  boot.querySelector("#boot-skip").addEventListener("click", finish);
  window.addEventListener("keydown", onKey);

  // ---------- helpers ----------
  const addHTML = (html, cls = "") => {
    const d = document.createElement("div");
    if (cls) d.className = cls;
    d.innerHTML = html;
    screen.append(d);
    return d;
  };
  const add = (text) => {
    const d = addHTML("");
    d.textContent = text;
    return d;
  };
  const setCaret = (el) => {
    screen.querySelectorAll(".caret").forEach((e) => e.classList.remove("caret"));
    el.classList.add("caret");
  };
  const type = async (el, text, speed = 60) => {
    setCaret(el);
    for (const ch of text) {
      if (cancelled) return;
      el.textContent += ch;
      await sleep(speed + Math.random() * speed * 0.5);
    }
  };

  // ---------- phase 1: GRUB menu ----------
  async function grub() {
    screen.className = "grub";
    screen.innerHTML = `
      <div class="grub-box">
        <div class="grub-title">GNU GRUB  version 2.12</div>
        <ul>${GRUB_ENTRIES.map((e, i) => `<li class="${i === 0 ? "sel" : ""}">${e}</li>`).join("")}</ul>
      </div>
      <div class="grub-help">
        Use the ↑ and ↓ keys to select which entry is highlighted.<br>
        Press enter to boot the selected OS.<br><br>
        The highlighted entry will be executed automatically in 1s.
      </div>`;
    await sleep(GRUB_MS);
  }

  // ---------- phase 2: rapid-fire boot log ----------
  async function bootLog() {
    screen.className = "log";
    screen.innerHTML = "";

    const addRandomLine = (t) => {
      const stamp = t.toFixed(6).padStart(10);
      const r = Math.random();
      if (r < 0.35) {
        add(`[ ${stamp} ] ${pick(KERNEL)}`);
      } else if (r < 0.65) {
        addHTML(`[  <span class="ok">OK</span>  ] Started ${pick(SERVICES)}.`);
      } else {
        addHTML(`[ ${stamp} ] ${HOST}: ${pick(FUNCS)} ... <span class="ok">done</span>`);
      }
      while (screen.childElementCount > MAX_LINES) screen.firstChild.remove();
    };

    // choose the lines where a slow process makes the log stall
    const pauses = new Map();
    while (pauses.size < PAUSE_COUNT) {
      pauses.set(10 + Math.floor(Math.random() * (LOG_LINES - 20)), pick(PAUSE_CHOICES));
    }
    const pauseTotal = [...pauses.values()].reduce((a, b) => a + b, 0);
    const floodMs = Math.max(500, LOG_MS - pauseTotal);

    let done = 0, t = 0, flood = 0;
    let last = performance.now();

    while (done < LOG_LINES) {
      if (cancelled) return;
      await frame();
      const now = performance.now();
      flood += now - last;
      last = now;

      const target = Math.min(LOG_LINES, Math.floor((LOG_LINES * flood) / floodMs));
      while (done < target) {
        if (pauses.has(done)) {
          const ms = pauses.get(done);
          pauses.delete(done);
          const name = pick(SLOW);
          const el = addHTML(`[ <span class="warn">***</span> ] Starting ${name}...`);
          await sleep(ms);
          if (cancelled) return;
          el.innerHTML = `[  <span class="ok">OK</span>  ] Started ${name}.`;
          last = performance.now(); // don't count the stall as flood time
          break;
        }
        t += Math.random() * 0.03;
        addRandomLine(t);
        done++;
      }
    }
  }

  // ---------- phase 3: the tty ----------
  async function tty() {
    screen.className = "tty";
    screen.innerHTML = "";
    add(`${HOST} (tty1)`);
    add("");
    const login = add(`${HOST} login: `);
    await sleep(450);
    await type(login, USER, 90);
    if (cancelled) return;
    await sleep(250);
    const pw = add("Password: ");
    setCaret(pw);
    await sleep(800); // a real tty shows nothing while typing a password
    if (cancelled) return;
    add(`Last login: ${new Date().toString().slice(0, 24)} on tty1`);
    const prompt = add(`[${USER}@${HOST} ~]$ `);
    await sleep(350);
    await type(prompt, "./launch.sh", 70);
    if (cancelled) return;
    await sleep(350);
  }

  await grub();
  if (cancelled) return;
  await bootLog();
  if (cancelled) return;
  await tty();
  finish();
}