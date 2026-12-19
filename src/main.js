import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/anton/400.css";
import "@fontsource/abril-fatface/400.css";
import "@fontsource/alfa-slab-one/400.css";
import "@fontsource/bebas-neue/400.css";
import "@fontsource/playfair-display/900.css";

import "./styles/themes.css";
import "./styles/base.css";
import "./styles/sections.css";
import "./styles/ui.css";
import "./styles/cutout.css";

import { initTheme } from "./theme.js";
import { renderAll } from "./render.js";
import { initCutouts } from "./cutout.js";
import { initScroll } from "./scroll.js";
import { initNav } from "./nav.js";
import { initCursor, initMagnetic } from "./cursor.js";
import { runBoot } from "./boot.js";

initTheme();
renderAll();
initCutouts();   // after renderAll, because the hero name is filled in there
initScroll();
initNav();
initCursor();
initMagnetic();
runBoot().then(() => document.querySelector("#hero-name")?.classList.add("pop"));