import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function initScroll() {
  const mm = gsap.matchMedia();

  mm.add("(min-width: 768px)", () => {
    const track = document.querySelector("#track");
    const panels = document.querySelectorAll(".panel");
    const step = 1 / (panels.length - 1);
    const THRESHOLD = 0.2; // how far into the next panel before it snaps forward (0 to 1)
    const distance = () => track.scrollWidth - window.innerWidth;

    gsap.to(track, {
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
  });
}
