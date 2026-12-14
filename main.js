import "@fontsource-variable/dm-sans";
import "@fontsource/instrument-serif/latin-400.css";
import "./style.css";
import {
  createIcons,
  Sunset,
  LampDesk,
  Maximize,
  X,
  Play,
  SkipForward,
  RotateCcw,
  Headphones,
  Timer,
  NotebookPen,
  CloudMoon,
  Cat,
  Pause,
  Heart,
} from "lucide";
import { buildRoom } from "./room";
import { mix, unlock, chime } from "./audio";
const $ = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
const icons = {
  Sunset,
  LampDesk,
  Maximize,
  X,
  Play,
  SkipForward,
  RotateCcw,
  Headphones,
  Timer,
  NotebookPen,
  CloudMoon,
  Cat,
  Pause,
  Heart,
};
const paintIcons = () => createIcons({ icons });
$("#pins").innerHTML = ["lamp-desk", "timer", "heart"]
  .map(
    (icon, i) =>
      '<button class="pin" aria-label="' +
      ["Sakelar lampu", "Timer laptop", "Elus kucing"][i] +
      '"><i data-lucide="' +
      icon +
      '"></i></button>',
  )
  .join("");
paintIcons();
let toastTimer;
function toast(s) {
  $("#toast").textContent = s;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("#toast").textContent = ""), 2400);
}
let duration = 25 * 60,
  remaining = duration,
  deadline = 0;
const pad = (n) => String(n).padStart(2, "0");
const format = () =>
  pad(Math.floor(remaining / 60)) + ":" + pad(remaining % 60);
function update() {
  if (deadline) {
    remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    if (!remaining) {
      deadline = 0;
      chime();
      toast("Sesi selesai ✦");
      $("#start").textContent = "Mulai";
    }
  }
  $("#digits").textContent = format();
}
function setTime(n) {
  duration = n * 60;
  remaining = duration;
  deadline = 0;
  $("#start").textContent = "Mulai";
  all("[data-min]").forEach((b) =>
    b.setAttribute("aria-pressed", +b.dataset.min === n),
  );
  update();
}
setTime(25);
setInterval(update, 500);
$("#start").onclick = () => {
  unlock();
  if (deadline) {
    update();
    deadline = 0;
    $("#start").textContent = "Lanjut";
  } else {
    if (!remaining) remaining = duration;
    deadline = Date.now() + remaining * 1000;
    $("#start").textContent = "Jeda";
  }
};
$("#reset").onclick = () => setTime(duration / 60);
all("[data-min]").forEach((b) => (b.onclick = () => setTime(+b.dataset.min)));
const clock = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
});
const room = buildRoom($("#room"), () =>
  deadline || remaining !== duration || !$("#focus").hidden
    ? format()
    : clock.format(new Date()),
);
function panel(id) {
  const active =
    $("aside").hidden || !id ? null : $("section:not([hidden])")?.id;
  if (active === id) id = null;
  $("aside").hidden = !id;
  all("section").forEach((el) => (el.hidden = el.id !== id));
  all("[data-panel]").forEach((b) => {
    const on = b.dataset.panel === id;
    b.setAttribute("aria-pressed", on);
    if (on) $("h2").textContent = b.textContent;
  });
  $("#pins").hidden = !!id;
  if (id === "cat") room.view(0.85);
  if (id === "focus") room.view(0);
}
panel(null);
all("[data-panel]").forEach((b) => (b.onclick = () => panel(b.dataset.panel)));
$("#close").onclick = () => panel(null);
$("#room").addEventListener("pointerdown", () => panel(null));
window.onkeydown = (e) => {
  if (e.key === "Escape") panel(null);
};
if (!document.fullscreenEnabled) $("#full").hidden = true;
$("#full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
let lamp = true,
  wet = true;
function lighting() {
  room.lamp(lamp, $("#hue").value);
  $("#lamp").setAttribute("aria-pressed", lamp);
}
$("#lamp").onclick = () => {
  lamp = !lamp;
  lighting();
  if (innerWidth < innerHeight) room.view(-0.78);
};
$("#hue").oninput = () => {
  lamp = true;
  lighting();
};
$("#fabric").oninput = (e) => {
  room.fabric(e.target.value);
  room.view(0.8);
};
function sky(n) {
  all("[data-sky]").forEach((b) =>
    b.setAttribute("aria-pressed", +b.dataset.sky === n),
  );
  room.sky(n);
}
all("[data-sky]").forEach((b) => (b.onclick = () => sky(+b.dataset.sky)));
sky(1);
function weather() {
  room.rain(wet);
  $("#weather").textContent = wet ? "Hujan aktif · Matikan" : "Nyalakan hujan";
}
$("#weather").onclick = () => {
  wet = !wet;
  weather();
};
weather();
const notes = $("textarea");
try {
  notes.value = localStorage.getItem("afterglow.notes") || "";
} catch {
  $("#saved").textContent = "Penyimpanan lokal diblokir";
}
notes.oninput = () => {
  try {
    localStorage.setItem("afterglow.notes", notes.value);
  } catch {
    $("#saved").textContent = "Catatan hanya tersedia sampai halaman ditutup";
  }
};
let music = false,
  ambient = false,
  index = 0;
function sound() {
  mix(
    music,
    ambient,
    index,
    ["volume", "rain", "wind"].map((id) => +$("#" + id).value),
  );
  $("#play").innerHTML =
    '<i data-lucide="' + (music ? "pause" : "play") + '"></i>';
  $("#play").setAttribute("aria-label", music ? "Jeda musik" : "Putar musik");
  $("#audio").textContent = ambient
    ? "Matikan suara alam"
    : "Aktifkan suara alam";
  $("#track").textContent = ["Amber Keys", "City Lights", "Quiet Pages"][index];
  paintIcons();
}
$("#play").onclick = () => {
  music = !music;
  sound();
};
$("#next").onclick = () => {
  index = (index + 1) % 3;
  music = true;
  sound();
};
$("#audio").onclick = () => {
  ambient = !ambient;
  sound();
};
all("input[type=range]").forEach(
  (el) =>
    (el.oninput = () => {
      if (el.id === "volume") music = true;
      else ambient = true;
      sound();
    }),
);
$("#walk").onclick = () => {
  room.walk();
  panel(null);
  $("#catLabel").textContent = "Mochi sedang jalan-jalan.";
  $("#walk").disabled = true;
  setTimeout(() => {
    $("#catLabel").textContent = "Mochi sedang tidur.";
    $("#walk").disabled = false;
  }, 8000);
};
$("#pet").onclick = () => {
  panel(null);
  room.pet();
  toast("Mochi · purrr ♡");
};
const pins = all(".pin");
pins[0].onclick = $("#lamp").onclick;
pins[1].onclick = () => panel("focus");
pins[2].onclick = $("#pet").onclick;
