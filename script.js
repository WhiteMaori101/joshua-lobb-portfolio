// Always open on the reel rather than a restored scroll position
if ("scrollRestoration" in history) history.scrollRestoration = "manual";

// Fade sections in as they scroll into view
const io = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    }
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// Tile videos: fetch only when first near the viewport, and play only while visible,
// so they don't compete with the landing reel on first load
const videoIO = new IntersectionObserver(
  (entries) => {
    for (const { target: v, isIntersecting } of entries) {
      if (isIntersecting) {
        if (!v.src) v.src = v.dataset.src;
        v.play().catch(() => {});
      } else if (v.src) {
        v.pause();
      }
    }
  },
  { rootMargin: "200px 0px" }
);
document.querySelectorAll(".lazy-video").forEach((v) => videoIO.observe(v));

// Self tapes: stay paused until clicked, then play with sound and show the
// player controls. Starting one tape pauses the other.
document.querySelectorAll(".tape").forEach((tile) => {
  const v = tile.querySelector("video");
  const btn = tile.querySelector(".tape-play");
  if (!v.getAttribute("src")) {
    btn.disabled = true;
    btn.querySelector("span").textContent = "Coming soon";
    return;
  }
  btn.addEventListener("click", () => {
    v.muted = false;
    v.controls = true;
    v.play().catch(() => {});
  });
  v.addEventListener("play", () => {
    tile.classList.add("playing");
    document.querySelectorAll(".tape video").forEach((o) => { if (o !== v) o.pause(); });
  });
});

// ------------------------------------------------------------------
// Landing reel
// ------------------------------------------------------------------
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Intro counter 00 -> 99 on the first visit, then reveal the landing.
// Repeat visits (flagged in localStorage) skip straight to the reveal.
(() => {
  const loader = document.querySelector(".loader");
  const count = document.querySelector(".loader-count");
  const finish = () => {
    loader.classList.add("done");
    document.body.classList.remove("is-loading");
    document.body.classList.add("ready");
    try { localStorage.setItem("introSeen", "1"); } catch (e) {}
  };
  const seen = document.documentElement.classList.contains("seen");
  if (reduceMotion || seen) { requestAnimationFrame(finish); return; }
  const duration = 1800;
  const start = performance.now();
  const step = (now) => {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    count.textContent = String(Math.round(eased * 99)).padStart(2, "0");
    if (t < 1) requestAnimationFrame(step);
    else setTimeout(finish, 250);
  };
  requestAnimationFrame(step);
})();

// Film-edge ruler ticks (duplicated so the loop is seamless)
document.querySelectorAll(".ruler-track").forEach((track, i) => {
  const base = i === 0 ? 240 : 380;
  const ticks = Array.from({ length: 24 }, (_, n) => `<span>${base + n * 10}</span>`).join("");
  track.innerHTML = ticks + ticks;
});

// Reel: one muted video (media/hero-reel.mp4) that loops on its own.
// Each entry is the second a shot starts in that video, and its film.
const CLIPS = [
  { start: 0.0, title: "Ko Au — I Am" },
  { start: 2.0, title: "Red vs White" },
  { start: 3.5, title: "Heat" },
  { start: 5.5, title: "Movement Film" },
  { start: 6.4, title: "Arcade" },
  { start: 8.2, title: "Red vs White" },
  { start: 9.7, title: "Ko Au — I Am" },
  { start: 11.2, title: "Party Network" },
  { start: 12.7, title: "Arcade" },
  { start: 14.7, title: "Heat" },
  { start: 16.7, title: "Ko Au — I Am" },
  { start: 18.2, title: "Red vs White" },
  { start: 19.7, title: "Movement Film" },
  { start: 21.0, title: "The Final Verdict" },
  { start: 21.7, title: "Arcade" },
  { start: 25.2, title: "Ko Au — I Am" },
  { start: 27.0, title: "Red vs White" },
  { start: 28.5, title: "Movement Film" },
  { start: 29.45, title: "Heat" },
  { start: 30.95, title: "Arcade" },
  { start: 32.45, title: "Ko Au — I Am" },
  { start: 36.15, title: "Red vs White" },
  { start: 38.65, title: "Movement Film" },
  { start: 39.8, title: "Red vs White" },
  { start: 41.3, title: "Arcade" },
  { start: 43.3, title: "Ko Au — I Am" },
  { start: 45.1, title: "Red vs White" },
  { start: 47.1, title: "Heat" },
  { start: 49.1, title: "Movement Film" },
  { start: 50.6, title: "Arcade" },
  { start: 52.1, title: "Ko Au — I Am" },
  { start: 53.6, title: "Arcade" },
  { start: 55.1, title: "Movement Film" },
  { start: 56.5, title: "Ko Au — I Am" },
];

const pad = (n) => String(n).padStart(2, "0");
const reel = document.getElementById("reel-frame");
const tc = document.getElementById("timecode");
const clipIndex = document.getElementById("clip-index");
const clipTitle = document.getElementById("clip-title");
document.getElementById("clip-count").textContent = "." + pad(CLIPS.length);

reel.addEventListener("timeupdate", () => {
  const t = reel.currentTime || 0;
  const s = Math.floor(t);
  tc.textContent = `00:${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
  let i = 0;
  while (i + 1 < CLIPS.length && t >= CLIPS[i + 1].start) i++;
  clipIndex.textContent = pad(i + 1) + ".";
  clipTitle.textContent = CLIPS[i].title;
});
// Some browsers block autoplay until muted is set in script
reel.muted = true;
reel.play().catch(() => {});
