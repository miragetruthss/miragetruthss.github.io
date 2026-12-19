import "./styles/themes.css";
import "./styles/base.css";
import "./styles/sections.css";
import "./styles/ui.css";
import { initTheme } from "./theme.js";
import { renderAll } from "./render.js";
import { initScroll } from "./scroll.js";
import { initNav } from "./nav.js";
import { initCursor, initMagnetic } from "./cursor.js";

initTheme();
renderAll();
initScroll();
initNav();       // build the menu first...
initCursor();
initMagnetic();  // ...so the magnetic effect also reaches its buttons
