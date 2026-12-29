#!/usr/bin/env node
// Keyline page tool. Built from packages/look, so change it there. MIT, Mehul Kumar.

// packages/look/src/index.ts
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

// packages/look/src/page.ts
function measure(ask) {
  const found = [];
  const round = Math.round;
  const wide = Math.min(ask.width, document.documentElement.clientWidth);
  const high = innerHeight;
  const style = /* @__PURE__ */ new Map();
  const css = (el) => {
    let s = style.get(el);
    if (!s) {
      s = getComputedStyle(el);
      style.set(el, s);
    }
    return s;
  };
  const seen = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true });
  const place = (r) => [
    round(r.left + scrollX),
    round(r.top + scrollY),
    round(r.width),
    round(r.height)
  ];
  const short = (text, most = 48) => {
    const t = text.replace(/\s+/g, " ").trim();
    return t.length > most ? `${t.slice(0, most - 1)}…` : t;
  };
  const onlyHeard = (el) => {
    for (let up = el; up && up !== document.body; up = up.parentElement) {
      const r = up.getBoundingClientRect();
      const s = css(up);
      if (r.width <= 1 && r.height <= 1 && s.overflow !== "visible") return true;
      if (s.clip === "rect(0px, 0px, 0px, 0px)" || s.clipPath === "inset(50%)") return true;
    }
    return false;
  };
  const decoration = (el) => Boolean(el.closest('[aria-hidden="true"], [inert]'));
  const nameOf2 = (el) => {
    const by = el.getAttribute("aria-labelledby");
    if (by) {
      const text2 = by.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? "").join(" ");
      if (text2.trim()) return short(text2, 80);
    }
    const label = el.getAttribute("aria-label");
    if (label?.trim()) return short(label, 80);
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) {
      const text2 = [...el.labels ?? []].map((l) => l.textContent).join(" ");
      if (text2.trim()) return short(text2, 80);
      if (el instanceof HTMLInputElement && /^(submit|button|reset)$/.test(el.type))
        return el.value || el.type;
    }
    const own = [...el.querySelectorAll("img[alt], svg[aria-label], svg title")].map((i) => i.getAttribute("alt") ?? i.getAttribute("aria-label") ?? i.textContent ?? "").join(" ");
    const text = `${el.textContent ?? ""} ${own}`;
    if (text.trim()) return short(text, 80);
    const wrap = el.closest("label")?.textContent;
    if (wrap?.trim()) return short(wrap, 80);
    return short(el.getAttribute("title") ?? el.getAttribute("placeholder") ?? "", 80);
  };
  const roleOf = (el) => {
    const role = el.getAttribute("role");
    if (role) return role;
    if (el instanceof HTMLInputElement)
      return { checkbox: "checkbox", radio: "radio", range: "slider", submit: "button", button: "button" }[el.type] ?? "field";
    return { A: "link", BUTTON: "button", SELECT: "select", TEXTAREA: "field", SUMMARY: "button" }[el.tagName] ?? "control";
  };
  const say = (el) => {
    const name = el.matches("a, button, input, select, textarea, summary, [role]") ? nameOf2(el) : "";
    const text = name || short(el.textContent ?? "");
    const kind = el.matches("a, button, input, select, textarea, summary") ? roleOf(el) : {
      H1: "headline",
      H2: "heading",
      H3: "heading",
      IMG: "picture",
      P: "text",
      LI: "item",
      TABLE: "table"
    }[el.tagName] ?? "box";
    const slot = el.closest("[data-slot]")?.getAttribute("data-slot");
    return text ? `${kind} “${short(text)}”` : `${kind}${slot ? ` in ${slot}` : ` <${el.tagName.toLowerCase()}>`}`;
  };
  const add = (rule2, el, what, detail, r) => {
    const box = r ?? el?.getBoundingClientRect();
    found.push({ rule: rule2, what, detail, box: box && box.width > 0 ? place(box) : void 0 });
  };
  const all = [...document.body.querySelectorAll("*")].filter(
    (el) => !el.closest("script, style, template, noscript, [data-look-skip]") && seen(el)
  );
  const words = [];
  for (const el of all) {
    if (el.closest("svg") || el.matches("option, textarea, select")) continue;
    const own = [...el.childNodes].filter((n) => n.nodeType === 3 && n.nodeValue?.trim());
    if (!own.length || onlyHeard(el)) continue;
    const range = document.createRange();
    const lines2 = [];
    for (const node of own) {
      range.selectNodeContents(node);
      lines2.push(...[...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1));
    }
    for (let up = el; up && up !== document.body && lines2.length; up = up.parentElement) {
      if (css(up).overflowX === "visible") continue;
      const b = up.getBoundingClientRect();
      for (let i = lines2.length - 1; i >= 0; i--) {
        const q = lines2[i];
        const [x0, x1] = [Math.max(q.left, b.left), Math.min(q.right, b.right)];
        const [y0, y1] = [Math.max(q.top, b.top), Math.min(q.bottom, b.bottom)];
        if (x1 - x0 > 1 && y1 - y0 > 1) lines2[i] = new DOMRect(x0, y0, x1 - x0, y1 - y0);
        else lines2.splice(i, 1);
      }
    }
    if (!lines2.length) continue;
    const [l, t] = [Math.min(...lines2.map((r) => r.left)), Math.min(...lines2.map((r) => r.top))];
    const box = new DOMRect(
      l,
      t,
      Math.max(...lines2.map((r) => r.right)) - l,
      Math.max(...lines2.map((r) => r.bottom)) - t
    );
    words.push({
      el,
      text: own.map((n) => n.nodeValue).join(" ").replace(/\s+/g, " ").trim(),
      lines: lines2,
      box
    });
  }
  const pen = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", {
    willReadFrequently: true
  });
  const colours = /* @__PURE__ */ new Map();
  const rgba = (colour) => {
    const known = colours.get(colour);
    if (known) return known;
    if (!pen) return [0, 0, 0, 1];
    pen.clearRect(0, 0, 1, 1);
    pen.fillStyle = "transparent";
    pen.fillStyle = colour;
    pen.fillRect(0, 0, 1, 1);
    const [r = 0, g = 0, b = 0, a = 0] = pen.getImageData(0, 0, 1, 1).data;
    const out2 = [r, g, b, a / 255];
    colours.set(colour, out2);
    return out2;
  };
  const over = (top2, under) => {
    const a = top2[3] ?? 1;
    return [0, 1, 2].map((i) => (top2[i] ?? 0) * a + (under[i] ?? 0) * (1 - a));
  };
  const light = (c) => {
    const [r = 0, g = 0, b = 0] = c.map((v) => {
      const s = v / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => {
    const [x, y] = [light(a), light(b)];
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  const behind = (el, at = el.getBoundingClientRect()) => {
    const layers = [];
    const [x, y] = [at.left + at.width / 2, at.top + at.height / 2];
    for (let up = el; up; up = up.parentElement) {
      const s = css(up);
      const r = up.getBoundingClientRect();
      const root = up === document.body || up === document.documentElement;
      if (!root && (x < r.left - 1 || x > r.right + 1 || y < r.top - 1 || y > r.bottom + 1)) continue;
      if (s.backgroundImage !== "none" || s.mixBlendMode !== "normal" || s.filter !== "none") return null;
      if (up !== el && s.position !== "static") {
        const between = [...up.children].some(
          (c2) => !c2.contains(el) && /^(IMG|VIDEO|CANVAS|SVG)$/i.test(c2.tagName) && css(c2).position === "absolute"
        );
        if (between) return null;
      }
      const c = rgba(s.backgroundColor);
      if (c[3] > 0) layers.push(c);
      if (c[3] >= 0.999) break;
    }
    let under = [255, 255, 255];
    for (const layer of layers.reverse()) under = over(layer, under);
    return under;
  };
  const switchedOff = (el) => Boolean(
    el.closest('[disabled], [aria-disabled="true"], [data-disabled]') || el.closest("label")?.querySelector('[disabled], [aria-disabled="true"], [data-disabled]')
  );
  const faint = /* @__PURE__ */ new Map();
  for (const w of words) {
    if (decoration(w.el) || switchedOff(w.el)) continue;
    const s = css(w.el);
    const under = behind(w.el, w.box);
    if (!under) continue;
    let see = 1;
    for (let up = w.el; up; up = up.parentElement) see *= Number(css(up).opacity);
    const ink2 = rgba(s.color);
    const top2 = over([ink2[0], ink2[1], ink2[2], ink2[3] * see], under);
    const size = Number.parseFloat(s.fontSize);
    const large = size >= 24 || size >= 18.66 && Number(s.fontWeight) >= 700;
    const need = large ? 3 : 4.5;
    const has2 = ratio(top2, under);
    if (has2 >= need - 0.05) continue;
    const key = `${s.color}${under.map(round).join()}${need}`;
    const before = faint.get(key);
    if (before) before.n++;
    else faint.set(key, { n: 1, at: w, ratio: has2, need });
  }
  for (const f of faint.values())
    add(
      "low-contrast",
      f.at.el,
      say(f.at.el),
      `${f.ratio.toFixed(1)} to 1, needs ${f.need}${f.n > 1 ? `, and ${f.n - 1} more like it` : ""}`,
      f.at.box
    );
  if (ask.only === "colour") return { found, first: [], controls: [], text: "" };
  const clips = (s) => s.overflowX !== "visible";
  const cutOff = (el) => {
    for (let up = el.parentElement; up && up !== document.documentElement; up = up.parentElement)
      if (clips(css(up))) return true;
    return false;
  };
  const extra = document.documentElement.scrollWidth - wide;
  if (extra > 1) {
    const guilty = all.filter((el) => el.getBoundingClientRect().right > wide + 1 && !cutOff(el)).filter((el, _, list2) => ![...el.children].some((c) => list2.includes(c))).slice(0, 3);
    for (const el of guilty.length ? guilty : [document.body])
      add(
        "sideways",
        el,
        say(el),
        `the page is ${extra} px wider than the screen${guilty.length ? "" : ", by something invisible, such as a larger touch area at the edge"}${guilty.length ? `, this ends at ${round(el.getBoundingClientRect().right)} of ${wide}` : ""}`
      );
  }
  for (const el of all) {
    const s = css(el);
    if (el.closest("svg") || onlyHeard(el) || decoration(el)) continue;
    const has2 = words.some((w) => w.el === el);
    if (!has2) continue;
    const cutX = el.scrollWidth - el.clientWidth;
    const cutY = el.scrollHeight - el.clientHeight;
    if (/hidden|clip/.test(s.overflowX) && cutX > 1 && el.clientWidth > 0) {
      if (s.textOverflow !== "ellipsis")
        add("cut-text", el, say(el), `${cutX} px of it are cut off on the right`);
      else if (el.closest("h1, h2, button, [role=tab], label"))
        add("cut-text", el, say(el), `ends in … with ${cutX} px missing, and people need to read it`);
    } else if (/hidden|clip/.test(s.overflowY) && cutY > Number.parseFloat(s.fontSize) * 0.6 && s.webkitLineClamp === "none" && el.clientHeight > 4)
      add("cut-text", el, say(el), `${cutY} px of it are cut off at the bottom`);
  }
  const lines = words.filter((w) => !decoration(w.el)).flatMap((w) => w.lines.map((r) => ({ w, r }))).sort((a, b) => a.r.top - b.r.top);
  const clashes = /* @__PURE__ */ new Set();
  for (let i = 0; i < lines.length && clashes.size < 12; i++) {
    const a = lines[i];
    for (let j = i + 1; j < lines.length; j++) {
      const b = lines[j];
      if (b.r.top > a.r.bottom - 3) break;
      if (a.w === b.w || a.w.el.contains(b.w.el) || b.w.el.contains(a.w.el)) continue;
      const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (x < 4 || y < Math.min(a.r.height, b.r.height) * 0.3) continue;
      const [px, py] = [Math.max(a.r.left, b.r.left) + x / 2, Math.max(a.r.top, b.r.top) + y / 2];
      const from = scrollY;
      if (py < 0 || py > high) scrollTo(0, py + scrollY - high / 2);
      const stack = document.elementsFromPoint(px, py - (scrollY - from));
      const [ia, ib] = [stack.findIndex((e) => a.w.el === e), stack.findIndex((e) => b.w.el === e)];
      scrollTo(0, from);
      if (ia < 0 || ib < 0) continue;
      const lower = Math.max(ia, ib);
      const covered = stack.slice(0, lower).some((e) => rgba(css(e).backgroundColor)[3] > 0.5);
      const key = `${say(a.w.el)}${say(b.w.el)}`;
      if (covered || clashes.has(key)) continue;
      clashes.add(key);
      add(
        "overlap",
        b.w.el,
        `${say(a.w.el)} and ${say(b.w.el)}`,
        `they lie over each other by ${round(x)} by ${round(y)} px`,
        b.r
      );
    }
  }
  const surface = (el) => {
    const s = css(el);
    if (s.boxShadow !== "none") return true;
    const lined = ["top", "right", "bottom", "left"].every(
      (side) => Number.parseFloat(s.getPropertyValue(`border-${side}-width`)) > 0
    );
    if (lined) return true;
    const own = rgba(s.backgroundColor);
    if (own[3] < 0.02) return s.backgroundImage !== "none";
    const under = el.parentElement && behind(el.parentElement);
    return !under || over(own, under).some((v, i) => Math.abs(v - under[i]) > 2);
  };
  const cramped = /* @__PURE__ */ new Set();
  for (const w of words) {
    if (decoration(w.el) || w.el.closest("pre, code, kbd, table, [role=grid], [data-slot=calendar]")) continue;
    let box = w.el;
    for (; box && box !== document.body; box = box.parentElement) if (surface(box)) break;
    if (!box || box === document.body || cramped.has(box)) continue;
    const r = box.getBoundingClientRect();
    if (r.width < 90 || r.height < 24 || r.width >= wide - 1 || clips(css(box))) continue;
    const [left, right] = [w.box.left - r.left, r.right - w.box.right];
    if (left < -1 || right < -1) {
      const by = round(Math.max(-left, -right));
      if (by > 2 && css(w.el).position !== "absolute") {
        cramped.add(box);
        add("leaves-box", w.el, say(w.el), `it stands ${by} px outside the box it belongs to`, w.box);
      }
    } else if (left < 5 && css(w.el).textAlign !== "center") {
      cramped.add(box);
      add("cramped", w.el, say(w.el), `${round(left)} px from the edge of its box`, w.box);
    }
  }
  const edges = /* @__PURE__ */ new Map();
  const blocks = all.filter((el) => {
    if (!el.matches("h1, h2, h3, h4, p, ul, ol, dl, table, form, figure, img, [data-slot=card], section > div"))
      return false;
    if (decoration(el) || onlyHeard(el) || el.closest("svg, [role=dialog], [data-slot=calendar], pre, td, th"))
      return false;
    const r = el.getBoundingClientRect();
    return r.width > 40 && r.height > 8 && css(el).textAlign !== "center" && r.left >= 0 && r.left < wide;
  });
  for (const el of blocks) {
    const x = round(el.getBoundingClientRect().left);
    edges.set(x, [...edges.get(x) ?? [], el]);
  }
  const strong = [...edges].filter(([, list2]) => list2.length >= 4).map(([x]) => x);
  const strays = [];
  for (const [x, list2] of edges) {
    if (list2.length > 2 || x === 0) continue;
    const near = strong.find((s) => s !== x && Math.abs(s - x) > 1 && Math.abs(s - x) <= 6);
    if (near === void 0) continue;
    for (const el of list2) {
      const text = say(el);
      if (strays.includes(text) || strays.length > 5) continue;
      strays.push(text);
      add(
        "near-miss",
        el,
        text,
        `starts at ${x} px, ${edges.get(near)?.length} other things start at ${near}`
      );
    }
  }
  for (const parent of all) {
    const kids = [...parent.children].filter((k) => seen(k) && surface(k));
    if (kids.length < 2 || kids.length > 24) continue;
    const rows2 = /* @__PURE__ */ new Map();
    for (const k of kids) {
      const r = k.getBoundingClientRect();
      if (r.width < 120 || r.height < 60) continue;
      const y = round(r.top);
      rows2.set(y, [...rows2.get(y) ?? [], k]);
    }
    for (const row2 of rows2.values()) {
      if (row2.length < 2) continue;
      const bottoms = row2.map((k) => k.getBoundingClientRect().bottom);
      const by = round(Math.max(...bottoms) - Math.min(...bottoms));
      if (by >= 3 && by <= 90)
        add(
          "ragged-row",
          parent,
          say(row2[0]),
          `${row2.length} boxes in a row, their lower edges differ by ${by} px`
        );
    }
  }
  const tall = document.documentElement.scrollHeight;
  const CELL = 24;
  const [cols, rows] = [Math.ceil(wide / CELL), Math.min(1200, Math.ceil(tall / CELL))];
  const grid = new Uint8Array(cols * rows);
  const ink = (r) => {
    const [x0, x1] = [Math.max(0, Math.floor(r.left / CELL)), Math.min(cols, Math.ceil(r.right / CELL))];
    const [y0, y1] = [
      Math.max(0, Math.floor((r.top + scrollY) / CELL)),
      Math.min(rows, Math.ceil((r.bottom + scrollY) / CELL))
    ];
    for (let y = y0; y < y1; y++) grid.fill(1, y * cols + x0, y * cols + Math.max(x0, x1));
  };
  for (const w of words) for (const r of w.lines) ink(r);
  for (const el of all) {
    const r = el.getBoundingClientRect();
    if (el.matches("img, video, canvas, svg, input, textarea, select, button, iframe, hr")) ink(r);
    else if (r.height < high * 0.9 && r.width < wide * 0.96 && surface(el)) ink(r);
    else {
      const s = css(el);
      if (Number.parseFloat(s.borderTopWidth)) ink(new DOMRect(r.left, r.top, r.width, 1));
      if (Number.parseFloat(s.borderBottomWidth)) ink(new DOMRect(r.left, r.bottom - 1, r.width, 1));
    }
    const way = css(el).position === "sticky" && el.parentElement?.getBoundingClientRect();
    if (way) ink(new DOMRect(r.left, way.top, r.width, way.height));
  }
  const heights = new Int32Array(cols + 1);
  const end = Math.floor(grid.lastIndexOf(1) / cols) + 1;
  let best = { area: 0, x: 0, y: 0, w: 0, h: 0 };
  for (let y = 0; y < end; y++) {
    for (let x = 0; x < cols; x++) heights[x] = grid[y * cols + x] ? 0 : heights[x] + 1;
    const stack = [];
    for (let x = 0; x <= cols; x++) {
      while (stack.length && heights[stack.at(-1)] >= heights[x]) {
        const h = heights[stack.pop()];
        const from = stack.length ? stack.at(-1) + 1 : 0;
        const w = x - from;
        if (h * CELL < high * 0.42 || w * CELL < wide * 0.42) continue;
        if (h * w > best.area) best = { area: h * w, x: from, y: y - h + 1, w, h };
      }
      stack.push(x);
    }
  }
  if (best.area * CELL * CELL > wide * high * 0.3) {
    const r = new DOMRect(best.x * CELL, best.y * CELL - scrollY, best.w * CELL, best.h * CELL);
    const side = best.w > cols * 0.9 ? "across the whole width" : best.x < cols * 0.1 ? "on the left" : "on the right";
    add(
      "empty",
      null,
      `an empty area ${side}`,
      `${best.w * CELL} by ${best.h * CELL} px, from ${best.y * CELL} px down the page`,
      r
    );
  }
  const sizes = /* @__PURE__ */ new Map();
  const families = /* @__PURE__ */ new Map();
  let tiny = 0;
  let tinyAt;
  for (const w of words) {
    if (decoration(w.el)) continue;
    const s = css(w.el);
    const size = Math.round(Number.parseFloat(s.fontSize) * 10) / 10;
    if (w.box.top + scrollY < high * 1.2) sizes.set(size, (sizes.get(size) ?? 0) + 1);
    if (size < 11.5) {
      tiny++;
      tinyAt ??= w;
    }
    const family = s.fontFamily.split(",")[0]?.replace(/["']/g, "").trim() ?? "";
    if (family && !families.has(family)) families.set(family, w.el);
    if (w.el.matches("p, li, dd, blockquote") && w.lines.length > 3) {
      const per = w.text.length / new Set(w.lines.map((l) => round(l.top))).size;
      if (per > 95) add("long-lines", w.el, say(w.el), `about ${round(per)} letters in a line`);
    }
  }
  if (tiny && tinyAt)
    add(
      "tiny-text",
      tinyAt.el,
      say(tinyAt.el),
      `${css(tinyAt.el).fontSize}${tiny > 1 ? `, and ${tiny - 1} more` : ""}`,
      tinyAt.box
    );
  if (sizes.size > 7)
    add(
      "many-sizes",
      null,
      "the first screen",
      `${sizes.size} sizes of text: ${[...sizes.keys()].sort((a, b) => b - a).join(", ")} px`
    );
  const ruler = document.createElement("span");
  ruler.textContent = "mmmmmmwwiiiijjj Aa0123";
  ruler.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;font-size:80px";
  document.body.append(ruler);
  const width = (family) => {
    ruler.style.fontFamily = family;
    return ruler.offsetWidth;
  };
  const GENERIC = /^(serif|sans-serif|monospace|system-ui|ui-\w+(-\w+)?|cursive|fantasy|emoji|math|-apple-system|BlinkMacSystemFont)$/i;
  for (const [family, el] of families) {
    if (GENERIC.test(family)) continue;
    const faces = [...document.fonts].filter((f) => f.family.replace(/["']/g, "") === family);
    if (faces.length && faces.every((f) => f.status !== "error")) continue;
    const missing = ["serif", "monospace"].every((g) => width(`"${family}", ${g}`) === width(g));
    if (missing) add("font-missing", el, `the typeface ${family}`, "it did not load, so another one is shown");
  }
  ruler.remove();
  const USABLE = "a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=tab], [role=switch], [role=checkbox], [role=slider], [role=combobox], [role=menuitem]";
  const usable = all.filter((el) => el.matches(USABLE) && !onlyHeard(el) && !decoration(el));
  const controls = usable.map((el) => ({ name: nameOf2(el), role: roleOf(el) }));
  const reactOf = (el) => {
    const key = Object.keys(el).find((k) => k.startsWith("__reactProps$"));
    return key ? el[key] ?? null : null;
  };
  const listens = (el) => {
    if (!reactOf(el)) return true;
    for (let up = el, i = 0; up && i < 6; up = up.parentElement, i++) {
      const props = reactOf(up) ?? {};
      if (Object.keys(props).some(
        (k) => /^on(Click|Pointer(Down|Up)|Mouse(Down|Up)|Key(Down|Up)|Change|Submit|Focus)/.test(k)
      ))
        return true;
    }
    return false;
  };
  const forPhones = [];
  const collect = (list2, inside) => {
    for (const rule2 of list2) {
      const own = inside || rule2 instanceof CSSSupportsRule && /touch-callout/.test(rule2.conditionText);
      if (own && rule2 instanceof CSSStyleRule && rule2.style.fontSize) forPhones.push(rule2.selectorText);
      if ("cssRules" in rule2) collect(rule2.cssRules, own);
    }
  };
  if (ask.touch)
    for (const sheet of document.styleSheets)
      try {
        collect(sheet.cssRules, false);
      } catch {
      }
  let small = 0;
  for (const el of usable) {
    const r = el.getBoundingClientRect();
    const name = nameOf2(el);
    const off = el.matches("[disabled], [aria-disabled=true], [data-disabled]");
    if (!name) add("nameless", el, say(el), "a screen reader has nothing to say here");
    if (el instanceof HTMLAnchorElement) {
      const to = el.getAttribute("href") ?? "";
      const place2 = (
        // #/orders is a page of an app that keeps its address there.
        /^#[^/!]/.test(to) && !document.getElementById(decodeURIComponent(to.slice(1)))
      );
      if (to === "" || to === "#" || to.startsWith("javascript:")) {
        if (!reactOf(el)?.onClick) add("goes-nowhere", el, say(el), `its address is “${to}”`);
      } else if (place2) add("goes-nowhere", el, say(el), `there is no ${to} on this page`);
    } else if (el instanceof HTMLButtonElement && !off && !(el.type === "submit" && el.form) && !listens(el))
      add("does-nothing", el, say(el), "nothing happens when it is pressed");
    const more = getComputedStyle(el, "::after");
    const grow = more.position === "absolute" && more.content !== "none";
    const w = Math.max(r.width, grow ? Number.parseFloat(more.width) || 0 : 0);
    const h = Math.max(r.height, grow ? Number.parseFloat(more.height) || 0 : 0);
    const inText = el.matches("a") && css(el).display === "inline";
    const labelled = el instanceof HTMLInputElement && (el.labels?.length ?? 0) > 0;
    if (!inText && !labelled && !off && r.width > 0 && Math.min(w, h) < (ask.touch ? 24 : 18) && ++small <= 4)
      add("small-target", el, say(el), `${round(w)} by ${round(h)} px`);
    if (ask.touch && !forPhones.some((selector) => el.matches(selector)) && el.matches("input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea, select") && Number.parseFloat(css(el).fontSize) < 16)
      add("zooms-in", el, say(el), `its text is ${css(el).fontSize}, so an iPhone zooms in on it`);
  }
  if (small > 4) add("small-target", null, `${small - 4} more small targets`, "the same fault");
  for (const el of usable.slice(0, 160)) {
    if (el.matches("input[type=checkbox], input[type=radio], input[type=file], input[type=range]")) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) continue;
    const were = [];
    for (let up = el.parentElement; up; up = up.parentElement)
      if (up.scrollHeight > up.clientHeight || up.scrollWidth > up.clientWidth)
        were.push([up, up.scrollTop, up.scrollLeft]);
    let lid = null;
    for (const inline of ["center", "end", "start"]) {
      el.scrollIntoView({ block: "center", inline, behavior: "instant" });
      const n = el.getBoundingClientRect();
      const on = (dx, dy) => {
        const [x, y] = [n.left + n.width * dx, n.top + n.height * dy];
        if (x <= 0 || x >= wide || y <= 0 || y >= high) return null;
        const hit = document.elementFromPoint(x, y);
        if (!hit || el.contains(hit) || hit.contains(el) || hit.closest("label")?.contains(el)) return null;
        return hit.closest(USABLE)?.contains(el) || el.closest(USABLE)?.contains(hit) ? null : hit;
      };
      const lids = [on(0.5, 0.5), on(0.2, 0.25), on(0.8, 0.25), on(0.2, 0.75), on(0.8, 0.75)];
      lid = lids.filter(Boolean).length >= 4 ? lids[0] ?? null : null;
      if (!lid) break;
    }
    if (lid) add("covered", el, say(el), `${say(lid)} lies on it`, r);
    for (const [up, top2, left] of were) up.scrollTo({ top: top2, left, behavior: "instant" });
  }
  for (const img of all.filter((el) => el instanceof HTMLImageElement)) {
    const r = img.getBoundingClientRect();
    const what = img.alt ? `picture “${short(img.alt)}”` : `picture ${short(img.currentSrc.split("/").pop() ?? "")}`;
    if (img.complete && !img.naturalWidth && img.currentSrc)
      add("broken-picture", img, what, "it did not load");
    if (!img.hasAttribute("alt")) add("no-alt", img, what, "it has no alt text");
    if (!img.naturalWidth || r.width < 24) continue;
    const [is, should] = [r.width / r.height, img.naturalWidth / img.naturalHeight];
    if (css(img).objectFit === "fill" && Math.abs(is / should - 1) > 0.04)
      add(
        "stretched",
        img,
        what,
        `${round(r.width)} by ${round(r.height)} px, but it is ${img.naturalWidth} by ${img.naturalHeight}`
      );
    if (!/\.svg/.test(img.currentSrc) && img.naturalWidth < r.width * 0.9)
      add("blurry", img, what, `shown ${round(r.width)} px wide, but it only has ${img.naturalWidth}`);
  }
  const wrong = /\b(undefined|NaN|\[object Object\]|Invalid Date|lorem ipsum|dolor sit amet)\b|\{\{.*?\}\}|\$\{.*?\}|\bnull\b(?=[\s,.]|$)/i;
  for (const w of words) {
    if (w.el.closest(
      "pre, code, kbd, samp, [data-slot=terminal], [data-slot=code-block], [data-slot=json-view]"
    ))
      continue;
    const hit = wrong.exec(w.text);
    if (hit) add("broken-text", w.el, say(w.el), `it says “${hit[0]}”`, w.box);
  }
  const amount = (text) => {
    const t = text.replace(/\s/g, " ").trim();
    const m = /^[^\d-]{0,5}(-?\d[\d.,' ]*)(?:[^\d]{0,12})$/.exec(t);
    if (!m || /%|:|\//.test(t)) return null;
    let n = m[1].replace(/[' ]/g, "").replace(/[.,]$/, "");
    const [dot, comma] = [n.lastIndexOf("."), n.lastIndexOf(",")];
    const last = Math.max(dot, comma);
    const tail = n.length - last - 1;
    if (last >= 0 && (tail === 1 || tail === 2) && !(dot >= 0 && comma >= 0 && dot === comma))
      n = `${n.slice(0, last).replace(/[.,]/g, "")}.${n.slice(last + 1)}`;
    else n = n.replace(/[.,]/g, "");
    return Number.isFinite(Number(n)) ? Number(n) * (/^[^\d]*[-−–(]/.test(t) && Number(n) > 0 ? -1 : 1) : null;
  };
  const TOTAL = /^(grand |order )?(total|sum|gesamt|summe|altogether)\b/i;
  const PART = /^(sub|zwischen)-?(total|summe)\b|^items\b/i;
  const adds = (label, parts, total, el) => {
    const from = parts.findLastIndex((p) => PART.test(p.label));
    const list2 = from >= 0 ? parts.slice(from) : parts;
    if (list2.length < 2) return;
    const sum = list2.reduce((s, p) => s + p.n, 0);
    if (Math.abs(sum - total) < 0.011) return;
    const plain2 = list2.filter((p) => !/tax|vat|gst|mwst|includ/i.test(p.label)).reduce((s, p) => s + p.n, 0);
    if (Math.abs(plain2 - total) < 0.011) return;
    add(
      "wrong-sum",
      el,
      `“${short(label)}”`,
      `it says ${total}, the ${list2.length} lines above it make ${Math.round(sum * 100) / 100}`
    );
  };
  for (const table of all.filter((el) => el instanceof HTMLTableElement)) {
    const lines2 = [...table.rows].map((row2) => [...row2.cells].map((c) => c.textContent?.trim() ?? ""));
    lines2.forEach((cells, i) => {
      if (!TOTAL.test(cells[0] ?? "")) return;
      const total = amount(cells.at(-1) ?? "");
      if (total === null) return;
      const parts = lines2.slice(0, i).flatMap((c) => {
        const n = c.length > 1 ? amount(c.at(-1) ?? "") : null;
        return n === null ? [] : [{ label: c[0] ?? "", n }];
      });
      if (parts.length === table.rows.length - 2 || parts.length >= 2)
        adds(cells[0] ?? "", parts, total, table.rows[i]);
    });
  }
  const row = (el) => {
    const texts = words.filter((w) => el.contains(w.el)).map((w) => w.text);
    if (texts.length < 2 || texts.length > 4) return null;
    const n = amount(texts.at(-1) ?? "");
    return n === null ? null : { label: texts[0], n };
  };
  for (const w of words) {
    if (!TOTAL.test(w.text) || w.text.length > 24 || w.el.closest("table")) continue;
    const line = w.el.parentElement;
    const own = line && row(line);
    if (!line || !own) continue;
    const box = line.parentElement;
    const before = box ? [...box.children].slice(0, [...box.children].indexOf(line)) : [];
    const list2 = before.flatMap((b) => row(b) ? [b] : [...b.children]);
    const parts = list2.map(row).filter((r) => r !== null);
    if (parts.length === list2.length) adds(own.label, parts, own.n, line);
  }
  const heads = all.filter(
    (el) => /^H[1-6]$/.test(el.tagName) && !decoration(el) && !el.closest("[role=dialog]")
  );
  const ones = heads.filter((h) => h.tagName === "H1");
  if (ones.length !== 1)
    add(
      "headline",
      ones[1] ?? null,
      "the headline",
      ones.length ? `there are ${ones.length} h1` : "there is no h1"
    );
  heads.forEach((h, i) => {
    const [is, was] = [Number(h.tagName[1]), Number(heads[i - 1]?.tagName[1] ?? 1)];
    if (is > was + 1) add("heading-jump", h, say(h), `h${is} after h${was}`);
  });
  const head = [];
  if (!document.title.trim()) head.push("a title");
  if (!document.documentElement.lang) head.push("the language on <html lang>");
  if (!document.querySelector("meta[name=viewport]"))
    head.push("the viewport meta tag, without it phones show it tiny");
  if (head.length) add("head", null, "the page", `missing: ${head.join(", ")}`);
  const weight = (w) => {
    const s = css(w.el);
    const under = behind(w.el) ?? [255, 255, 255];
    return Number.parseFloat(s.fontSize) ** 1.6 * (0.6 + Number(s.fontWeight) / 1e3) * Math.min(1, ratio(rgba(s.color), under) / 7);
  };
  const written = all.filter(
    (el) => el.matches("textarea, input") && "value" in el
  ).filter((el) => el.value.trim() && !/checkbox|radio|range|hidden|file/.test(el.type)).map((el) => ({ el, text: el.value, lines: [], box: el.getBoundingClientRect() }));
  const top = [...words, ...written].filter((w) => !decoration(w.el) && w.box.top + scrollY < high && w.box.bottom + scrollY > 0).map((w) => ({
    text: `“${short(w.text, 60)}” (${round(Number.parseFloat(css(w.el).fontSize))} px)`,
    by: weight(w)
  })).sort((a, b) => b.by - a.by);
  const media = all.filter((el) => el.matches("img, video, canvas, svg") && !el.parentElement?.closest("svg")).map((el) => ({ el, r: el.getBoundingClientRect() })).filter(({ r }) => r.top + scrollY < high * 0.9 && r.width * r.height > wide * high * 0.06).sort((a, b) => b.r.width * b.r.height - a.r.width * a.r.height)[0];
  const first = top.slice(0, 3).map((t) => t.text);
  if (media)
    first.push(
      `${media.el.tagName.toLowerCase()} of ${round(media.r.width)} by ${round(media.r.height)} px, ${round(media.r.width * Math.min(media.r.height, high) / (wide * high) * 100)}% of the screen`
    );
  return {
    found,
    first,
    controls,
    text: words.map((w) => w.text).join("\n")
  };
}

// packages/look/src/rules.ts
var rule = (id, level, why, fix) => ({ id, level, why, fix });
var rules = [
  rule(
    "script-error",
    "error",
    "Something stopped working while the page loaded.",
    "Fix the error first. Everything else may follow from it."
  ),
  rule("not-found", "error", "A file the page asks for is not there.", "Correct the address or take it out."),
  rule(
    "missing-control",
    "error",
    "People came to do this, and there is nothing to do it with.",
    "Add the control, or say on the page why it is not possible."
  ),
  rule(
    "sideways",
    "error",
    "The page moves left and right under the finger.",
    "Give the wide thing max-w-full or min-w-0, or a box of its own that scrolls."
  ),
  rule(
    "overlap",
    "error",
    "Two texts lie on each other and neither can be read.",
    "Let them take room in the layout and do not place them by hand."
  ),
  rule(
    "cut-text",
    "error",
    "The end of the text cannot be read.",
    "Let it wrap, make room, or write it shorter."
  ),
  rule(
    "leaves-box",
    "error",
    "The text hangs out of its box.",
    "min-w-0 on the text and on its parent, or let it wrap."
  ),
  rule(
    "covered",
    "error",
    "It cannot be pressed, because something lies on it.",
    "Move one of them, or set pointer-events-none on decoration."
  ),
  rule(
    "low-contrast",
    "error",
    "Many people cannot read this, and nobody can in the sun.",
    "Use the text colour made for this background, such as text-muted-foreground or text-brand-text."
  ),
  rule(
    "nameless",
    "error",
    "Somebody who cannot see it does not know what it does.",
    'Add aria-label with the action: "Delete note".'
  ),
  rule(
    "does-nothing",
    "error",
    "A button that does nothing is worse than no button.",
    "Make it work, or take it out."
  ),
  rule("goes-nowhere", "error", "The link leads nowhere.", "Give it a real address, or take it out."),
  rule(
    "broken-text",
    "error",
    "A value is missing, and the page shows the hole.",
    "Fix the data, and decide what stands there when it is empty."
  ),
  rule(
    "wrong-sum",
    "error",
    "The numbers do not add up, and people stop believing the page.",
    "Work the total out from the lines, do not write it by hand."
  ),
  rule(
    "broken-picture",
    "error",
    "There is a hole where a picture should be.",
    "Correct the address of the picture."
  ),
  rule("stretched", "error", "The picture is pulled out of shape.", "object-cover or object-contain."),
  rule(
    "font-missing",
    "error",
    "Another typeface is shown, with other widths.",
    "Load it, or take it out of the font stack."
  ),
  rule(
    "no-alt",
    "error",
    "A screen reader reads out the file name.",
    'Say what the picture shows, or alt="" when it only decorates.'
  ),
  rule(
    "headline",
    "error",
    "It is not clear what the page is called.",
    "One h1 that says what this page is."
  ),
  rule("head", "error", "Search, tabs and phones need it.", "Add it to the head of the page."),
  rule(
    "no-focus",
    "error",
    "With the keyboard nobody can see where they are.",
    "Leave the focus ring on. Never outline-none without something in its place."
  ),
  rule(
    "empty",
    "look",
    "A large part of the screen says nothing.",
    "Is it calm on purpose? If not, let the content use the width, or bring what comes next up."
  ),
  rule(
    "near-miss",
    "look",
    "It misses a line by a few pixels and looks like an accident.",
    "Put it on the line, or clearly away from it."
  ),
  rule(
    "ragged-row",
    "look",
    "Boxes in a row that nearly end together look unfinished.",
    "Let them stretch, or take the boxes away."
  ),
  rule("cramped", "look", "The text sticks to the edge of its box.", "Give the box px-3 or more."),
  rule(
    "small-target",
    "look",
    "It is hard to hit.",
    "hit-area makes it larger for the finger and not for the eye."
  ),
  rule(
    "zooms-in",
    "look",
    "On an iPhone the page jumps when somebody taps the field.",
    "text-base on phones."
  ),
  rule("tiny-text", "look", "It is hard to read.", "text-xs is the smallest size there is."),
  rule(
    "many-sizes",
    "look",
    "With so many sizes nothing is more important than the rest.",
    "Four sizes on a screen are enough. Use weight and colour."
  ),
  rule("long-lines", "look", "The eye loses the start of the next line.", "max-w-[65ch]."),
  rule("blurry", "look", "The picture is shown larger than it is.", "Use a larger file, or show it smaller."),
  rule(
    "heading-jump",
    "look",
    "A level is missing in the outline.",
    "Use the next level and change its size with a class."
  )
];
var ruleById = new Map(rules.map((r) => [r.id, r]));
function gather(measured) {
  const out2 = /* @__PURE__ */ new Map();
  for (const { at, found } of measured)
    for (const f of found) {
      const key = `${f.rule} ${f.what}`;
      const known = out2.get(key);
      if (known) {
        if (!known.at.includes(at)) known.at.push(at);
      } else out2.set(key, { ...f, level: ruleById.get(f.rule)?.level ?? "look", at: [at] });
    }
  const order = new Map(rules.map((r, i) => [r.id, i]));
  return [...out2.values()].sort((a, b) => (order.get(a.rule) ?? 99) - (order.get(b.rule) ?? 99));
}
function report(findings, most = 6) {
  const lines = [];
  for (const level of ["error", "look"]) {
    const list2 = findings.filter((f) => f.level === level);
    if (!list2.length) continue;
    lines.push(level === "error" ? "Wrong, fix these:" : "Look at these in the pictures, and decide:", "");
    for (const r of rules.filter((x) => x.level === level)) {
      const hits = list2.filter((f) => f.rule === r.id);
      if (!hits.length) continue;
      lines.push(`${r.id}: ${r.why} ${r.fix}`);
      for (const h of hits.slice(0, most)) lines.push(`  - ${h.what}: ${h.detail} (${h.at.join(", ")})`);
      if (hits.length > most) lines.push(`  - and ${hits.length - most} more`);
      lines.push("");
    }
  }
  return lines.join("\n").trimEnd();
}

// packages/look/src/index.ts
async function findPlaywright(cwd = process.cwd()) {
  const from = createRequire(join(cwd, "package.json"));
  for (const name of ["@playwright/test", "playwright", "playwright-core"])
    try {
      const mod = await import(pathToFileURL(from.resolve(name)).href);
      return mod.chromium ?? mod.default?.chromium;
    } catch {
    }
  return null;
}
async function openBrowser(chromium2) {
  const own = process.env.CHROME_PATH;
  if (own) return chromium2.launch({ executablePath: own });
  try {
    return await chromium2.launch();
  } catch (first) {
    for (const channel of ["chrome", "msedge"])
      try {
        return await chromium2.launch({ channel });
      } catch {
      }
    throw first;
  }
}
var nameOf = (width) => width <= 700 ? "phone" : width <= 1100 ? "tablet" : "desktop";
var plain = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
async function settle(page, wait2) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const step = innerHeight * 0.8;
    for (let y = 0; y < Math.min(document.documentElement.scrollHeight, 4e4); y += step) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 50));
    }
    scrollTo(0, 0);
    const ends = document.getAnimations().filter((a) => Number.isFinite(Number(a.effect?.getComputedTiming().endTime))).map((a) => a.finished.catch(() => {
    }));
    await Promise.race([Promise.all(ends), new Promise((r) => setTimeout(r, 2500))]);
  });
  await page.waitForTimeout(wait2);
}
async function focus(page) {
  const out2 = [];
  await page.evaluate(() => {
    scrollTo(0, 0);
    document.activeElement?.blur();
  });
  for (let i = 0; i < 18; i++) {
    await page.keyboard.press("Tab");
    await page.waitForTimeout(30);
    const lost = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body || el.hasAttribute("data-look-seen")) return el ? "end" : null;
      if (el.tagName === "IFRAME") return "";
      el.setAttribute("data-look-seen", "");
      const look2 = () => {
        const out3 = [];
        for (let up = el, n = 0; up && n < 4; up = up.parentElement, n++)
          for (const part of [void 0, "::before", "::after"]) {
            const s = getComputedStyle(up, part);
            out3.push(
              [
                s.outlineStyle === "none" ? "" : s.outlineWidth + s.outlineColor,
                s.boxShadow,
                s.borderColor,
                s.backgroundColor,
                s.color,
                s.textDecorationLine,
                s.opacity
              ].join()
            );
          }
        for (const kid of [...el.querySelectorAll("*")].slice(0, 160)) {
          const s = getComputedStyle(kid);
          out3.push(
            [s.boxShadow, s.outlineStyle, s.backgroundColor, s.borderColor, s.opacity, s.translate].join()
          );
        }
        return out3.join("|");
      };
      const quick = document.createElement("style");
      quick.textContent = "*,*::before,*::after{transition:none!important}";
      document.head.append(quick);
      const on = look2();
      el.blur();
      const off = look2();
      el.focus({ preventScroll: true });
      quick.remove();
      const own = getComputedStyle(el);
      const ringed = own.outlineStyle !== "none" && Number.parseFloat(own.outlineWidth) >= 1.5 || / 0px 0px 0px [2-9]/.test(own.boxShadow);
      if (on !== off || ringed) return "";
      const r = el.getBoundingClientRect();
      const name2 = (el.getAttribute("aria-label") ?? el.textContent ?? el.getAttribute("placeholder") ?? "").trim();
      return JSON.stringify({
        name: name2.replace(/\s+/g, " ").slice(0, 48) || el.tagName.toLowerCase(),
        box: [
          Math.round(r.left + scrollX),
          Math.round(r.top + scrollY),
          Math.round(r.width),
          Math.round(r.height)
        ]
      });
    });
    if (lost === "end") break;
    if (!lost) continue;
    const { name, box } = JSON.parse(lost);
    out2.push({
      rule: "no-focus",
      what: `“${name}”`,
      detail: "looks the same with and without the focus",
      box
    });
  }
  await page.evaluate(() => {
    for (const el of document.querySelectorAll("[data-look-seen]")) el.removeAttribute("data-look-seen");
    document.activeElement?.blur();
    scrollTo(0, 0);
  });
  return out2;
}
var PIECE = { phone: 1688, tablet: 1500, desktop: 1300 };
var MOST = { phone: 5, tablet: 4, desktop: 6 };
async function shoot(page, sheet, width, base, format) {
  const kind = format === "jpeg" ? { type: "jpeg", quality: 72 } : { type: "png" };
  const end = format === "jpeg" ? "jpg" : "png";
  const size = nameOf(width);
  const tall = await page.evaluate(() => document.documentElement.scrollHeight);
  const pieces = [];
  for (let y = 0, n = 0; y < tall && n < MOST[size]; y += PIECE[size], n++)
    pieces.push(
      await page.screenshot({
        fullPage: true,
        clip: { x: 0, y, width, height: Math.min(PIECE[size], tall - y) },
        animations: "disabled",
        ...size === "phone" ? {} : kind
      })
    );
  if (size !== "phone" || pieces.length === 1)
    return pieces.map((data, i) => {
      const path2 = `${base}${pieces.length > 1 ? `-${i + 1}` : ""}.${size === "phone" ? "png" : end}`;
      writeFileSync(path2, data);
      return path2;
    });
  await sheet.setViewportSize({ width: pieces.length * (width + 16) + 16, height: 400 });
  await sheet.setContent(
    `<body style="margin:0;padding:16px;display:flex;gap:16px;align-items:start;background:#8a8a8a">${pieces.map((d) => `<img width="${width}" src="data:image/png;base64,${d.toString("base64")}">`).join("")}`
  );
  const path = `${base}.${end}`;
  await sheet.screenshot({ path, fullPage: true, ...kind });
  return [path];
}
var mark = (page, found) => page.evaluate((list2) => {
  const layer = document.createElement("div");
  layer.setAttribute("data-look-skip", "");
  layer.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:2147483647";
  for (const { rule: rule2, box } of list2) {
    if (!box) continue;
    const [x, y, w, h] = box;
    const it = document.createElement("div");
    it.style.cssText = `position:absolute;left:${x - 2}px;top:${y - 2}px;width:${w + 4}px;height:${h + 4}px;outline:2px solid #e5007d;outline-offset:0`;
    const name = document.createElement("span");
    name.textContent = rule2;
    name.style.cssText = "position:absolute;left:-2px;bottom:100%;background:#e5007d;color:#fff;font:600 11px/16px system-ui,sans-serif;padding:0 5px;white-space:nowrap";
    it.append(name);
    layer.append(it);
  }
  document.documentElement.append(layer);
}, found);
var unmark = (page) => page.evaluate(() => {
  for (const el of document.querySelectorAll("[data-look-skip]")) el.remove();
});
async function press(page, name) {
  const exact = new RegExp(`^\\s*${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`, "i");
  for (const target of [
    page.getByRole("button", { name: exact }),
    page.getByRole("link", { name: exact }),
    page.getByRole("tab", { name: exact }),
    page.getByRole("button", { name }),
    page.getByText(name, { exact: true })
  ])
    if (await target.first().isVisible().catch(() => false)) {
      await target.first().click({ timeout: 4e3 });
      await page.waitForTimeout(600);
      return true;
    }
  return false;
}
async function look(browser2, address, options = {}) {
  const {
    widths: widths2 = [390, 820, 1440],
    out: out2 = ".keyline/look",
    expect: expect2 = [],
    wait: wait2 = 300,
    format = "png"
  } = options;
  const { protocol, pathname, search, hash } = new URL(address);
  const spot = protocol === "file:" ? pathname.split("/").at(-1) : pathname + search + hash;
  const name = spot.replace(/\W+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "home";
  if (out2) {
    mkdirSync(out2, { recursive: true });
    writeFileSync(join(out2, ".gitignore"), "*\n");
  }
  const measured = [];
  const pictures2 = [];
  const notes = [];
  let first = [];
  const known = [];
  let text = "";
  const sheet = await browser2.newPage();
  for (const width of [...widths2].sort((a, b) => a - b)) {
    const touch = width <= 700;
    const size = nameOf(width);
    const at = `${width}`;
    const context = await browser2.newContext({
      viewport: { width, height: touch ? 844 : 900 },
      hasTouch: touch,
      isMobile: touch,
      colorScheme: "light"
    });
    const page = await context.newPage();
    const found = [];
    const heard = /* @__PURE__ */ new Set();
    const hear = (rule2, what, detail) => {
      if (heard.has(what + detail) || heard.size > 12) return;
      heard.add(what + detail);
      found.push({ rule: rule2, what, detail });
    };
    page.on("pageerror", (e) => hear("script-error", "an error", e.message.split("\n")[0]));
    page.on("console", (m) => {
      if (m.type() === "error" && !/Failed to load resource/.test(m.text()))
        hear("script-error", "the console", m.text().split("\n")[0]?.slice(0, 200));
    });
    page.on("response", (r) => {
      if (r.status() >= 400 && !/favicon/.test(r.url())) hear("not-found", r.url(), `answers ${r.status()}`);
    });
    await page.goto(address, { waitUntil: "load", timeout: 6e4 });
    await page.waitForLoadState("networkidle", { timeout: 8e3 }).catch(() => {
    });
    await settle(page, wait2);
    for (const target of options.press ?? [])
      if (!await press(page, target))
        hear("missing-control", `“${target}”`, "there is nothing with this name to press");
    const light = await page.evaluate(measure, { touch, width });
    found.push(...light.found);
    known.push(...light.controls);
    text += `
${light.text}`;
    first = light.first;
    const base = join(out2 || ".", `${name}-${size}`);
    if (out2) pictures2.push(...await shoot(page, sheet, width, `${base}-light`, format));
    if (width === Math.max(...widths2) && !options.press?.length) found.push(...await focus(page));
    if (found.length) measured.push({ at, found });
    if (out2) {
      const marks = found.filter((f) => f.box);
      if (marks.length && size !== "tablet") {
        await mark(page, marks);
        pictures2.push(...await shoot(page, sheet, width, `${base}-marked`, format));
        await unmark(page);
      }
    }
    if (size === "tablet") {
      await context.close();
      continue;
    }
    const ground = () => page.evaluate(() => {
      for (const el of [document.body, document.documentElement]) {
        const c = getComputedStyle(el).backgroundColor;
        if (!/, 0\)|\/ 0\)|transparent/.test(c)) return c;
      }
      return "";
    });
    const before = await ground();
    await page.emulateMedia({ colorScheme: "dark" });
    await page.evaluate(() => {
      const root = document.documentElement;
      root.classList.add("dark");
      root.classList.remove("light");
      if (root.dataset.theme === "light") root.dataset.theme = "dark";
    });
    await page.waitForTimeout(350);
    if (before === await ground()) {
      if (!notes.length) notes.push("The page looks the same in dark mode, so only light was looked at.");
    } else {
      const dark = await page.evaluate(measure, { touch, width, only: "colour" });
      if (dark.found.length) measured.push({ at: `${at} dark`, found: dark.found });
      if (out2) pictures2.push(...await shoot(page, sheet, width, `${base}-dark`, format));
    }
    await context.close();
  }
  await sheet.close();
  const missing = [];
  for (const want of expect2) {
    const words = plain(want).split(" ");
    const has2 = (t) => {
      const said = ` ${plain(t)} `;
      return words.every((w) => said.includes(` ${w}`));
    };
    if (known.some((c) => has2(c.name))) continue;
    missing.push({
      rule: "missing-control",
      what: `“${want}”`,
      detail: text.split("\n").some(has2) ? "the words are on the page, but there is nothing to press or fill in" : "nothing on the page has this name"
    });
  }
  if (missing.length) measured.unshift({ at: "all widths", found: missing });
  const findings = gather(measured);
  return { address, passed: !findings.some((f) => f.level === "error"), findings, first, pictures: pictures2, notes };
}

// packages/look/bin/look.ts
var HELP = `Opens a page at phone, tablet and desktop width, in light and dark, measures it, and takes pictures.

  look <address> [more addresses]

  --expect "a, b"     names of what people must be able to do here: "Add member, Export, Filter by status"
  --press "a, b"      press these first, to look at a menu, a dialog or another tab
  --widths 390,1440   other widths. 700 and less is a phone. Default 390, 820, 1440
  --wait 1000         milliseconds to wait after loading, for a page that fetches late
  --out folder        where the pictures go. Default .keyline/look
  --no-pictures       only measure
  --json              the same as data
  --rules             list what is measured

The address can be http://localhost:5173, a page on the web, or file:///…/page.html.
It needs Playwright: npm install -D @playwright/test, and once npx playwright install chromium.`;
var args = process.argv.slice(2);
var take = (name) => {
  const at = args.indexOf(name);
  if (at < 0) return void 0;
  const [, value] = args.splice(at, 2);
  if (value === void 0 || value.startsWith("--")) {
    console.error(`${name} needs a value

${HELP}`);
    process.exit(2);
  }
  return value;
};
var has = (name) => {
  const at = args.indexOf(name);
  if (at >= 0) args.splice(at, 1);
  return at >= 0;
};
var list = (value) => value?.split(",").map((v) => v.trim()).filter(Boolean);
if (has("--help") || has("-h")) {
  console.log(HELP);
  process.exit(0);
}
if (has("--rules")) {
  console.log(rules.map((r) => `${r.id.padEnd(17)}${r.level.padEnd(7)}${r.why} ${r.fix}`).join("\n"));
  process.exit(0);
}
var expect = list(take("--expect"));
var press2 = list(take("--press"));
var widths = list(take("--widths"))?.map(Number);
var wait = Number(take("--wait") ?? 300);
var out = take("--out");
var json = has("--json");
var pictures = !has("--no-pictures");
var unknown = args.find((a) => a.startsWith("-"));
if (unknown || !args.length || widths?.some((w) => !(w >= 200)) || Number.isNaN(wait)) {
  console.error(
    `${unknown ? `Unknown option ${unknown}` : args.length ? "A number is wrong" : "Give the address of the page"}

${HELP}`
  );
  process.exit(2);
}
var chromium = await findPlaywright();
if (!chromium) {
  console.error("Playwright is not in this project. Run: npm install -D @playwright/test");
  process.exit(2);
}
var browser = await openBrowser(chromium).catch((e) => {
  console.error(
    `No browser could be started. Run: npx playwright install chromium
${e.message.split("\n")[0]}`
  );
  process.exit(2);
});
var results = [];
for (const address of args) {
  try {
    results.push(
      await look(browser, /^\w+:\/\//.test(address) ? address : `http://${address}`, {
        expect,
        press: press2,
        widths,
        wait,
        out: pictures ? out : false
      })
    );
  } catch (e) {
    console.error(`${address} could not be opened: ${e.message.split("\n")[0]}`);
    await browser.close();
    process.exit(2);
  }
}
await browser.close();
if (json) console.log(JSON.stringify(results, null, 2));
else
  for (const r of results) {
    console.log(`${r.address}
`);
    if (r.findings.length) console.log(`${report(r.findings)}
`);
    if (r.first.length)
      console.log(`Seen first: ${r.first.join(", then ")}.
Is that what people came for?
`);
    for (const n of r.notes) console.log(`${n}
`);
    if (r.pictures.length)
      console.log(`Pictures, open each one:
${r.pictures.map((p) => `  ${p}`).join("\n")}
`);
    const wrong = r.findings.filter((f) => f.level === "error").length;
    const see = r.findings.length - wrong;
    console.log(
      wrong ? `${wrong} to fix${see ? `, ${see} to look at` : ""}.` : `Nothing is measurably wrong${see ? `, ${see} to look at` : ""}. That does not make it good: look at the pictures.`
    );
  }
process.exit(results.every((r) => r.passed) ? 0 : 1);
