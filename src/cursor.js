import gsap from "gsap";

// Only on devices with a real mouse; phones and tablets skip all of this
const hasMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

export function initCursor() {
  if (!hasMouse) return;
  document.body.classList.add("has-cursor");

  const main = document.createElement("div");
  main.id = "cursor";
  const trail = document.createElement("div");
  trail.id = "cursor-trail";
  document.body.append(main, trail);

  gsap.set(main, { xPercent: -50, yPercent: -50, rotation: 45 });
  gsap.set(trail, { xPercent: -50, yPercent: -50 });

  const setX = gsap.quickSetter(main, "x", "px");
  const setY = gsap.quickSetter(main, "y", "px");
  const trailX = gsap.quickTo(trail, "x", { duration: 0.2, ease: "power3" });
  const trailY = gsap.quickTo(trail, "y", { duration: 0.2, ease: "power3" });

  let shown = false;
  window.addEventListener("mousemove", (e) => {
    if (!shown) {
      shown = true;
      gsap.set([main, trail], { x: e.clientX, y: e.clientY, opacity: 1 });
    }
    setX(e.clientX);
    setY(e.clientY);
    trailX(e.clientX);
    trailY(e.clientY);
  });

  document.documentElement.addEventListener("mouseleave", () =>
    gsap.to([main, trail], { opacity: 0, duration: 0.2 }));
  document.documentElement.addEventListener("mouseenter", () =>
    gsap.to([main, trail], { opacity: 1, duration: 0.2 }));

  // The trailing dot swells over anything clickable
  const CLICKABLE = "a, button, [data-magnetic]";
  document.addEventListener("mouseover", (e) => {
    if (e.target.closest(CLICKABLE)) gsap.to(trail, { scale: 3, opacity: 0.35, duration: 0.2 });
  });
  document.addEventListener("mouseout", (e) => {
    if (e.target.closest(CLICKABLE)) gsap.to(trail, { scale: 1, opacity: 1, duration: 0.2 });
  });
}

export function initMagnetic() {
  if (!hasMouse) return;
  const STRENGTH = 0.35; // higher = stronger pull

  document.querySelectorAll("[data-magnetic]").forEach((el) => {
    const xTo = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3" });
    let cx = 0, cy = 0;

    el.addEventListener("mouseenter", () => {
      // Remember where the button's center really is, ignoring any current pull
      const r = el.getBoundingClientRect();
      cx = r.left + r.width / 2 - gsap.getProperty(el, "x");
      cy = r.top + r.height / 2 - gsap.getProperty(el, "y");
    });
    el.addEventListener("mousemove", (e) => {
      xTo((e.clientX - cx) * STRENGTH);
      yTo((e.clientY - cy) * STRENGTH);
    });
    el.addEventListener("mouseleave", () => { xTo(0); yTo(0); });
  });
}
