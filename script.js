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
// Each entry is the second the clip starts in that video.
const CLIPS = [
  { start: 0,  title: "Red vs White" },
  { start: 19, title: "Heat" },
  { start: 39, title: "Party Network" },
  { start: 42, title: "Arcade" },
  { start: 54, title: "Ko Au — I Am" },
  { start: 112, title: "Movement Film" },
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
