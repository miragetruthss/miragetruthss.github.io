import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let st = null; // the desktop ScrollTrigger (null on mobile)

export function initScroll() {
  const mm = gsap.matchMedia();

  mm.add("(min-width: 768px)", () => {
    const track = document.querySelector("#track");
    const panels = document.querySelectorAll(".panel");
    const step = 1 / (panels.length - 1);
    const THRESHOLD = 0.2;
    const distance = () => track.scrollWidth - window.innerWidth;

    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: "none",
      scrollTrigger: {
        trigger: "#viewport",
        pin: true,
        scrub: 1,
        end: () => "+=" + distance(),
        invalidateOnRefresh: true,
        snap: {
          snapTo: (value, self) => {
            const pos = value / step;
            const base = Math.floor(pos);
            const frac = pos - base;
            if (self.direction > 0) {
              return (frac > THRESHOLD ? base + 1 : base) * step;
            }
            return (frac < 1 - THRESHOLD ? base : base + 1) * step;
          },
          duration: { min: 0.2, max: 0.6 },
          delay: 0.05,
          ease: "power2.inOut",
        },
      },
    });

    st = tween.scrollTrigger;
    return () => { st = null; };
  });
}

export function goToPanel(index) {
  const panels = document.querySelectorAll(".panel");
  if (st) {
    const y = st.start + (st.end - st.start) * (index / (panels.length - 1));
    window.scrollTo({ top: y, behavior: "smooth" });
  } else {
    panels[index].scrollIntoView({ behavior: "smooth" });
  }
}

export function getActiveIndex() {
  const panels = document.querySelectorAll(".panel");
  if (st) return Math.round(st.progress * (panels.length - 1));

  let best = 0;
  let bestDist = Infinity;
  panels.forEach((p, i) => {
    const d = Math.abs(p.getBoundingClientRect().top);
    if (d < bestDist) { bestDist = d; best = i; }
  });
  return best;
}
