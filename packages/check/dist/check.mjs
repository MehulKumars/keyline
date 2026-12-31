#!/usr/bin/env node
// Kulfi UI design checker. Built from packages/check, so change it there. MIT, Mehul Kumar.

// packages/check/bin/check.ts
import { existsSync, lstatSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, extname, join, relative, resolve } from "node:path";

// packages/check/src/markup.ts
var VOID = new Set(
  "area base br col embed hr img input link meta param source track wbr path circle rect line polyline polygon ellipse stop use".split(
    " "
  )
);
var INLINE = /^\/?(?:b|strong|em|i|span|a|br|svg|kbd|code|small|sup|sub|mark|time|abbr)$/;
var blank = (s) => s.replace(/[^\n]/g, " ");
function stripComments(src, markup) {
  let out = src.replace(/<!--[\s\S]*?-->/g, blank).replace(/(?<![\w"'`*@/])\/\*[\s\S]*?\*\//g, blank);
  if (!markup)
    out = out.replace(/(^|[\s;{}(),])\/\/[^\n]*/g, (m, lead) => lead + blank(m.slice(lead.length)));
  return out;
}
var opensString = (s, i) => {
  const c = s[i];
  if (c === '"' || c === "`") return true;
  return c === "'" && !/[\p{L}\p{N}]/u.test(s[i - 1] ?? "");
};
function skipString(s, i, to) {
  const q = s[i];
  for (let j = i + 1; j < to; j++) {
    const c = s[j];
    if (c === "\\") j++;
    else if (c === q) return j + 1;
    else if (c === "\n" && q === "'") return -1;
  }
  return -1;
}
function skipBraces(s, i, to) {
  let depth = 0;
  for (let j = i; j < to; j++) {
    if (opensString(s, j)) {
      const end = skipString(s, j, to);
      if (end > 0) {
        j = end - 1;
        continue;
      }
    }
    if (s[j] === "{") depth++;
    else if (s[j] === "}" && --depth === 0) return j + 1;
  }
  return to;
}
function stringsIn(s, from = 0, to = s.length) {
  const out = [];
  for (let i = from; i < to; i++) {
    if (!opensString(s, i)) continue;
    const end = skipString(s, i, to);
    if (end < 0) continue;
    out.push({ text: s.slice(i + 1, end - 1), pos: i + 1 });
    if (s[i] === "`" && s.slice(i, end).includes("${")) out.push(...stringsIn(s, i + 1, end - 1));
    i = end - 1;
  }
  return out;
}
var NAMED = {
  rarr: "→",
  larr: "←",
  raquo: "»",
  rsaquo: "›",
  middot: "·",
  bull: "•",
  nbsp: " ",
  amp: "&",
  hellip: "…"
};
var decode = (s) => s.replace(/&(#x?[\da-f]+|\w+);/gi, (m, e) => {
  if (e[0] !== "#") return NAMED[e] ?? m;
  const n = /^#x/i.test(e) ? Number.parseInt(e.slice(2), 16) : Number(e.slice(1));
  return n > 0 && n < 1114112 ? String.fromCodePoint(n) : m;
});
function readTags(s, from, to, elements, outer, host) {
  const stack = [];
  let last = from;
  const flush = (end) => {
    const f = stack.at(-1);
    if (!f) return;
    let start = f.depth === 0 ? last : -1;
    const push = (a, b) => {
      const raw = s.slice(a, b);
      if (!raw.trim()) return;
      const t = { text: decode(raw).replace(/\s+/g, " ").trim(), pos: a + raw.search(/\S/) };
      f.el.texts.push(t);
      f.el.order.push(t);
    };
    let codeFrom = f.depth > 0 ? last : -1;
    for (let i = last; i < end; i++) {
      if (f.depth > 0 && opensString(s, i)) {
        const e = skipString(s, i, end);
        if (e > 0) {
          i = e - 1;
          continue;
        }
      }
      if (s[i] === "{") {
        if (f.depth++ === 0) {
          push(start, i);
          start = -1;
          codeFrom = i + 1;
          f.expr = "";
          f.exprAt = i;
        }
      } else if (s[i] === "}" && f.depth > 0 && --f.depth === 0) {
        const code = s.slice(codeFrom, i);
        const literal = code.trim().match(/^(['"`])([\s\S]*)\1$/);
        if (literal && !literal[2]?.includes("${"))
          push(codeFrom + code.indexOf(literal[1]) + 1, i - 1);
        else if ((f.expr + code).trim()) f.el.dynamic = true;
        f.expr = "";
        codeFrom = -1;
        start = i + 1;
      }
    }
    if (f.depth > 0) f.expr += s.slice(codeFrom, end);
    else if (start >= 0) push(start, end);
  };
  for (let i = from; i < to; i++) {
    if (s[i] !== "<") continue;
    const m = /^<(\/?)([A-Za-z][\w.:-]*)?(?=[\s/>])/.exec(s.slice(i, i + 80));
    if (!m) continue;
    const close = m[1] === "/";
    const name = m[2] ?? "";
    if (!name && !/^<\/?>/.test(s.slice(i, i + 3))) continue;
    if (/[\w$]/.test(s[i - 1] ?? "") && !close && !INLINE.test(name) && !(stack.length && stack.at(-1)?.depth === 0 && /^[a-z]/.test(name)))
      continue;
    if (close) {
      const at = stack.findLastIndex((f2) => f2.el.name === name);
      if (at < 0) continue;
      flush(i);
      stack.length = at;
      last = s.indexOf(">", i) + 1 || to;
      i = last - 1;
      continue;
    }
    const el = {
      name,
      pos: i,
      attrs: [],
      spread: false,
      parent: stack.at(-1)?.el ?? outer,
      host: stack.length ? null : host,
      children: [],
      texts: [],
      order: [],
      dynamic: false,
      repeated: false,
      side: null
    };
    const nested = [];
    let j = i + m[0].length;
    let selfClosed = false;
    let closed = false;
    while (j < to) {
      const c = s[j];
      if (/\s/.test(c)) j++;
      else if (c === ">") {
        j++;
        closed = true;
        break;
      } else if (c === "/") {
        selfClosed = s[j + 1] === ">";
        j++;
      } else if (c === "{") {
        const e = skipBraces(s, j, to);
        el.spread = true;
        j = e;
      } else {
        const n = /^[^\s=/>{}"']+/.exec(s.slice(j, j + 200));
        if (!n) {
          j++;
          continue;
        }
        const pos = j;
        j += n[0].length;
        const eq = /^\s*=\s*/.exec(s.slice(j, j + 40));
        if (!eq) {
          el.attrs.push({ name: n[0], value: "", kind: "bare", pos });
          continue;
        }
        j += eq[0].length;
        const q = s[j];
        if (q === '"' || q === "'") {
          const e = s.indexOf(q, j + 1);
          const end = e < 0 ? to : e;
          el.attrs.push({ name: n[0], value: s.slice(j + 1, end), kind: "text", pos: j + 1 });
          j = end + 1;
        } else if (q === "{" || q === "`") {
          const e = q === "{" ? skipBraces(s, j, to) : skipString(s, j, to);
          const end = e < 0 ? to : e;
          el.attrs.push({ name: n[0], value: s.slice(j + 1, end - 1), kind: "code", pos: j + 1 });
          if (q === "{") nested.push([j + 1, end - 1]);
          j = end;
        } else {
          const v = /^[^\s>]*/.exec(s.slice(j, j + 2e3));
          el.attrs.push({ name: n[0], value: v[0], kind: "text", pos: j });
          j += v[0].length;
        }
      }
    }
    if (!closed) continue;
    if (/^[A-Z]$/.test(name) || el.attrs.some((a) => a.name === "extends")) continue;
    flush(i);
    const f = stack.at(-1);
    if (f) {
      el.repeated = f.depth > 0 && /\.map\(/.test(f.expr);
      if (f.depth > 0) el.side = { at: f.exprAt, n: f.expr.match(/[\s)]:\s/g)?.length ?? 0 };
      f.el.children.push(el);
      f.el.order.push(el);
    }
    elements.push(el);
    for (const [a, b] of nested) readTags(s, a, b, elements, el, el);
    last = j;
    i = j - 1;
    if (!selfClosed && !VOID.has(name)) stack.push({ el, depth: 0, expr: "", exprAt: 0 });
  }
  flush(to);
}
function read(src, markup) {
  const code = stripComments(src, markup);
  const tags = markup ? code.replace(/(<(script|style)\b[^>]*>)([\s\S]*?)(<\/\2>)/gi, (_, a, _n, b, c) => a + blank(b) + c).replace(/^---\n[\s\S]*?\n---/, blank) : code;
  const elements = [];
  readTags(tags, 0, tags.length, elements, null, null);
  elements.sort((a, b) => a.pos - b.pos);
  return { code, elements, strings: stringsIn(code) };
}
var attr = (el, ...names) => el.attrs.find((a) => names.includes(a.name));
var has = (el, ...names) => attr(el, ...names) !== void 0;
function classes(el) {
  return el.attrs.filter((a) => /^:?(class|className|class:list)$/.test(a.name)).map(
    (a) => a.kind === "code" || a.name.startsWith(":") ? stringsIn(a.value).map((s) => s.text).join(" ") : a.value
  ).join(" ");
}
function textOf(el) {
  return el.order.map((x) => "name" in x ? textOf(x) : x.text).filter(Boolean).join(" ");
}
var within = (el, test) => {
  for (let p = el.parent; p; p = p.parent) if (test(p)) return p;
  return null;
};
function apart(a, b) {
  const path = (e) => {
    const up = [e];
    for (let p = e.parent; p; p = p.parent) up.push(p);
    return up;
  };
  const [pa, pb] = [path(a), path(b)];
  if (pa.at(-1) !== pb.at(-1)) return true;
  return pa.some((x) => pb.some((y) => x.side && y.side && x.side.at === y.side.at && x.side.n !== y.side.n));
}

// packages/check/src/rules.ts
var PALETTE = "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
var COLOR_UTIL = "bg|text|border(?:-[trblxyse])?|ring|ring-offset|from|via|to|fill|stroke|outline|decoration|shadow|accent|caret|divide|placeholder";
var EDGE = "(?<![\\w.-])";
var isMarkup = (c) => c.ext !== "css";
var isPart = (c) => /components\/(ui|motion|backgrounds|illustrations)\//.test(c.path);
var isShowcase = (c) => /(^|\/)demos\/|\.(stories|test|spec)\.|(^|\/)bench\./.test(c.path);
var isButton = (e) => /^(button|Button|IconButton)$/.test(e.name);
var isLink = (e) => /^(a|Link|NavLink)$/.test(e.name);
var isHeading = (e) => /^h[1-6]$/.test(e.name);
var isIcon = (e) => e.name === "svg" || /Icon$/.test(e.name) || e.name === "Icon";
var isPanel = (e) => /^(Card|Panel)$/.test(e.name) || /(?<![\w:-])panel(?![\w-])/.test(classes(e));
var pictures = (c) => {
  const icon = /import\s*\{[^}]*\bImage\b(?!\s+as)[^}]*\}\s*from\s*['"][^'"]*(?:icon|lucide)/i.test(c.code);
  return c.elements.filter((e) => e.name === "img" || e.name === "Image" && !icon);
};
var isPopup = (e) => /(Dialog|Sheet|Drawer|Popover|Menu|Tooltip|Portal|Popup|Toast|Select|HoverCard)\w*$/.test(e.name);
function every(text, re, hit) {
  const out = [];
  for (const m of text.matchAll(re)) {
    const h = hit(m);
    if (h) out.push(h);
  }
  return out;
}
function property(code, pos) {
  const before = code.slice(Math.max(0, pos - 400), pos);
  const start = Math.max(before.lastIndexOf(";"), before.lastIndexOf("{"), before.lastIndexOf("}"));
  return /^\s*['"]?([\w-]+)['"]?\s*:/.exec(before.slice(start + 1).replace(/^\s*style="/, ""))?.[1] ?? "";
}
function copy(c) {
  if (!isMarkup(c)) return [];
  const inTags = c.elements.flatMap(
    (e) => /^(code|pre|kbd|style|script|title)$/.test(e.name) ? [] : e.texts
  );
  const seen = new Set(inTags.map((t) => t.pos));
  const quoted = c.strings.filter(
    (s) => !seen.has(s.pos) && /^[\p{Lu}\p{N}]/u.test(s.text.trim()) && /\s/.test(s.text.trim()) && !/(?:^|\s)[a-z-]+[:[][\w[-]/.test(s.text) && !/(?:from|import)\s*$/.test(c.code.slice(Math.max(0, s.pos - 9), s.pos - 1))
  );
  return [...inTags, ...quoted];
}
var inCopy = (c, re, hit) => copy(c).flatMap(
  (t) => every(t.text, re, (m) => {
    const h = hit(m);
    return h && { ...h, pos: t.pos + m.index };
  })
);
function views(c) {
  if (!/^[jt]sx$/.test(c.ext)) return [c.elements];
  const starts = [
    ...c.code.matchAll(/^(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:function|const|class)\s+\w+/gm)
  ].map((m) => m.index);
  const groups = /* @__PURE__ */ new Map();
  for (const e of c.elements) {
    const key = starts.findLastIndex((s) => s <= e.pos);
    groups.set(key, [...groups.get(key) ?? [], e]);
  }
  return [...groups.values()];
}
var looksNamed = (e) => e.spread || has(
  e,
  "aria-label",
  "aria-labelledby",
  "title",
  ":aria-label",
  "label",
  "children",
  "set:html",
  "dangerouslySetInnerHTML"
);
function silent(e) {
  if (e.dynamic || e.texts.length) return false;
  return e.children.every((ch) => {
    if (isIcon(ch)) return !has(ch, "aria-label", "title") && !textOf(ch);
    if (ch.name === "img" || ch.name === "Image") return !attr(ch, "alt")?.value;
    if (/^[A-Z]/.test(ch.name) && !ch.children.length && !ch.texts.length) return false;
    if (looksNamed(ch)) return false;
    return silent(ch);
  });
}
var quote = (s) => `"${s.length > 48 ? `${s.slice(0, 45)}...` : s}"`;
var rules = [
  {
    id: "raw-color",
    level: "error",
    fix: "Use a named colour: bg-primary, text-muted-foreground, border-border, or var(--brand) in CSS.",
    find: (c) => {
      const raw = /#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})(?![\w-])|(?<![\w-])(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(\s*[\d.]/gi;
      const named = /(?<=[:\s,('"])(?:white|black|red|blue|green|purple|violet|indigo|orange|pink|yellow|teal|gr[ae]y)(?=['"\s;,)}!])/g;
      const says = "is a raw colour, so it will not follow the theme or dark mode.";
      const words = every(c.code, named, (m) => {
        const before = c.code.slice(Math.max(0, m.index - 300), m.index);
        const style = /style=(?:\{\{([^}]*)|"([^"]*))$/.exec(before)?.slice(1).join("");
        const prop = c.ext === "css" ? property(c.code, m.index) : /(?:^|[;,{])\s*([\w-]+)\s*:[^;:]*$/.exec(style ?? "")?.[1];
        return /^(?:color|background|fill|stroke|border|outline)(?![\w-]*(?:image|style|width))/i.test(
          prop ?? ""
        ) ? { pos: m.index, message: `${m[0]} ${says}` } : null;
      });
      const values = every(c.code, raw, (m) => {
        const pos = m.index;
        const before = c.code.slice(Math.max(0, pos - 60), pos);
        const css = c.ext === "css" || property(c.code, pos) !== "";
        const prop = property(c.code, pos);
        if (prop.startsWith("--") || /mask/i.test(prop) || /mask-\[[^\]\s]*$/.test(before)) return null;
        if (m[0][0] === "#") {
          const address = /(?:(?:href|to|id|xlinkHref|xlink:href)=\{?|\b(?:href|id|hash)\s*:\s*|(?:querySelector(?:All)?|closest|matches)\(\s*)["'`]?$|url\(["']?$/;
          if (address.test(before)) return null;
          if (c.ext === "css" && !prop) return null;
          const colored = /(?:color|fill|stroke|background|border|shadow|gradient|outline)[\w-]*["']?\s*[=:({][^;\n]*$/i;
          const inClass = /-\[[^\]\s]*$/.test(before);
          if (/^#\d+$/.test(m[0]) && !colored.test(before) && !inClass) return null;
          if (!inClass && !css && !/["'`(,:\s]$/.test(before)) return null;
          if (!css && !inClass && !/["'`][^"'`<>]*$/.test(before)) return null;
        }
        const line = c.code.slice(c.code.lastIndexOf("\n", pos) + 1, pos);
        if (/theme-color|themeColor/.test(line)) return null;
        const shown = m[0][0] === "#" ? m[0] : `${m[0].split("(")[0]}(...)`;
        return { pos, message: `${shown} ${says}` };
      });
      return [...values, ...words];
    }
  },
  {
    id: "palette-color",
    level: "error",
    fix: "Use a named colour: bg-brand-soft, text-success-text, bg-muted. The list is in DESIGN.md under Colors.",
    find: (c) => every(
      c.code,
      new RegExp(`${EDGE}(?:${COLOR_UTIL})-(?:${PALETTE})-(?:50|[1-9]00|950)\\b`, "g"),
      (m) => ({
        pos: m.index,
        message: `${m[0]} is from Tailwind's own palette, so it does not follow the theme. Where Kulfi UI switched that palette off, it draws nothing.`
      })
    )
  },
  {
    id: "black-white",
    level: "error",
    fix: "Use bg-background, bg-card or text-foreground, or the partner of the fill, such as text-primary-foreground.",
    find: (c) => every(
      c.code,
      new RegExp(`${EDGE}(?:(?:${COLOR_UTIL})-(?:white|black)(?![\\w/-])|text-(?:white|black)/\\d+)`, "g"),
      (m) => ({
        pos: m.index,
        message: `${m[0]} stays the same in dark mode.`
      })
    )
  },
  {
    id: "off-scale",
    level: "error",
    fix: "Use the scale: p-3, gap-4, text-sm, rounded-md, h-control-md. If you need a new size, change the theme.",
    find: (c) => [
      ...every(
        c.code,
        new RegExp(
          `${EDGE}-?(?:p[trblxyse]?|m[trblxyse]?|gap(?:-[xy])?|space-[xy]|text|rounded(?:-[trblse]{1,2})?|leading|tracking)-\\[-?[\\d.]+(?:px|rem|em)\\]`,
          "g"
        ),
        (m) => {
          const n = Math.abs(Number.parseFloat(m[0].split("[")[1]));
          const px = m[0].endsWith("rem]") ? n * 16 : n;
          if (/^-?(?:p|m|gap|space)/.test(m[0]) && px <= 4) return null;
          if (/em\]$/.test(m[0]) && !/rem\]$/.test(m[0]) && !/tracking|leading/.test(m[0])) return null;
          return {
            pos: m.index,
            message: `${m[0]} is a size of its own, so it will not change with the theme.`
          };
        }
      ),
      ...every(
        c.code,
        new RegExp(`${EDGE}(?:h|size)-\\[(\\d+)px\\]`, "g"),
        (m) => Number(m[1]) >= 24 && Number(m[1]) <= 56 ? {
          pos: m.index,
          message: `${m[0]} is a control size written by hand.`,
          fix: "Use h-control-sm, h-control-md or h-control-lg (size-control-* for squares)."
        } : null
      )
    ]
  },
  {
    id: "transition-all",
    level: "error",
    fix: "Name what moves: transition-colors, transition-opacity, or transition-[opacity,scale].",
    find: (c) => every(c.code, new RegExp(`${EDGE}transition-all\\b|transition(?:-property)?:\\s*all\\b`, "g"), (m) => ({
      pos: m.index,
      message: "Animating everything also animates layout, which stutters and moves things nobody meant to move."
    }))
  },
  {
    id: "nameless-control",
    level: "error",
    fix: 'Add aria-label with what it does, such as aria-label="Close".',
    find: (c) => c.elements.filter((e) => isButton(e) || isLink(e)).filter((e) => !(e.host && (looksNamed(e.host) || !silent(e.host) || !e.host.order.length))).filter((e) => {
      if (looksNamed(e) || !silent(e)) return false;
      const render = attr(e, "render");
      if (render && /aria-label|children/.test(render.value)) return false;
      const empty = !e.children.length;
      return !(empty && !e.host && (has(e, "id", "name") || e.name !== "button" && !/icon/.test(attr(e, "size")?.value ?? "")));
    }).map((e) => ({
      pos: e.pos,
      message: `This ${isLink(e) ? "link" : "button"} has only an icon, so a screen reader says nothing useful.`
    }))
  },
  {
    id: "image-alt",
    level: "error",
    fix: 'Say what the picture shows in alt. Use alt="" when it is only decoration.',
    find: (c) => pictures(c).filter((e) => !e.spread && !has(e, "alt", ":alt", "[alt]")).map((e) => ({ pos: e.pos, message: "This picture has no alt text." }))
  },
  {
    id: "image-size",
    level: "error",
    fix: "Give width and height, or a class such as aspect-video or size-10.",
    find: (c) => pictures(c).filter((e) => !e.spread && !has(e, "fill", "style", ":style")).filter((e) => {
      const src = attr(e, "src");
      return !(e.name === "Image" && src?.kind === "code" && /^\s*\w+\s*$/.test(src.value));
    }).filter((e) => !(has(e, "width", ":width") && has(e, "height", ":height"))).filter((e) => {
      const cl = classes(e);
      if (/(?<![\w-])(?:size|h|min-h|aspect|inset)-/.test(cl)) return false;
      const p = e.parent;
      const styled = p && /(?<![\w-])(?:size|h|aspect)-/.test(classes(p));
      const elsewhere = (c.ext === "html" || /<style\b/.test(c.code)) && has(e, "class");
      const module = /^\s*\w*styles?[.[]/i.test(attr(e, "className")?.value ?? "");
      return !styled && !elsewhere && !module;
    }).map((e) => ({ pos: e.pos, message: "This picture has no size, so the page jumps when it loads." }))
  },
  {
    id: "heading-jump",
    level: "error",
    fix: "Go down one level at a time. Change how it looks with classes, not with the tag.",
    find: (c) => views(c).flatMap((els) => {
      const hs = els.filter(isHeading);
      return hs.flatMap((h, i) => {
        const prev = hs[i - 1];
        if (!prev) return [];
        const titled = (e) => /^[A-Z]/.test(e.name) && has(e, "title", "heading");
        if (els.some((e) => titled(e) && e.pos > prev.pos && e.pos < h.pos)) return [];
        const [a, b] = [Number(prev.name[1]), Number(h.name[1])];
        return b > a + 1 ? [{ pos: h.pos, message: `The heading level jumps from h${a} to h${b}.` }] : [];
      });
    })
  },
  {
    id: "raw-element",
    level: "error",
    fix: "Use the part that is already in the project.",
    find: (c) => {
      if (!/^(tsx|jsx|astro)$/.test(c.ext) || isPart(c)) return [];
      const which = (e) => {
        if (e.name === "button") return "button";
        if (e.name === "select" || e.name === "textarea") return e.name;
        if (e.name !== "input") return "";
        const type = attr(e, "type")?.value ?? "text";
        if (/hidden|file|image/.test(type)) return "";
        return { checkbox: "checkbox", radio: "radio-group", range: "slider" }[type] ?? "input";
      };
      return c.elements.flatMap((e) => {
        const part = which(e);
        if (!part || !c.parts.has(part) || e.host) return [];
        const name = part.replace(/(^|-)(\w)/g, (_, _d, l) => l.toUpperCase());
        return [
          {
            pos: e.pos,
            message: `A bare <${e.name}> misses the states the ${name} part has.`,
            fix: `Use ${name} from components/ui/${part}.`
          }
        ];
      });
    }
  },
  {
    id: "zoom-disabled",
    level: "error",
    fix: 'Use content="width=device-width, initial-scale=1" and nothing more.',
    find: (c) => every(
      c.code,
      /user-scalable\s*=\s*(?:no|0)|maximum-scale\s*=\s*1(?![\d.])|userScalable:\s*false|maximumScale:\s*1\b/g,
      (m) => ({
        pos: m.index,
        message: "Zoom is switched off, so people who need larger text cannot read the page."
      })
    )
  },
  {
    id: "filler",
    level: "error",
    fix: "Write the real thing. If you do not have it, write a clear placeholder and say so.",
    find: (c) => every(
      c.code,
      /\blorem ipsum\b|\bdolor sit amet\b|\b(?:John|Jane) (?:Doe|Smith)\b|(?<![\w@./-])Acme(?: Inc| Corp)?\b(?![-/.]\w)/gi,
      (m) => ({
        pos: m.index,
        message: `${quote(m[0])} is filler text.`
      })
    )
  },
  // From here on: habits that make a page look machine-made.
  {
    id: "gradient-text",
    level: "hint",
    fix: "One flat colour: text-foreground.",
    find: (c) => every(c.code, /(?<![\w-])bg-clip-text\b|background-clip:\s*text\b/g, (m) => ({
      pos: m.index,
      message: "The text is filled with a gradient."
    }))
  },
  {
    id: "capital-label",
    level: "hint",
    fix: "Take the label away, or write it in sentence case at text-sm text-muted-foreground.",
    find: (c) => [
      ...c.strings.flatMap((s) => {
        const at = /(?<![\w-])uppercase(?![\w-])/.exec(s.text);
        return at && /(?<![\w-])tracking-(?!tight|normal)/.test(s.text) ? [{ pos: s.pos + at.index, message: "A small label in spaced capitals." }] : [];
      }),
      ...every(c.code, /text-transform:\s*uppercase/g, (m) => {
        const [a, b] = [c.code.lastIndexOf("{", m.index), c.code.indexOf("}", m.index)];
        return /letter-spacing:\s*(?!-|0\b)/.test(c.code.slice(a, b)) ? { pos: m.index, message: "A small label in spaced capitals." } : null;
      })
    ]
  },
  {
    id: "headline-pill",
    level: "hint",
    fix: "Take it out. News goes in a banner or in the changelog.",
    find: (c) => c.elements.filter((e) => e.name === "h1" && e.parent).flatMap((h) => {
      const sib = h.parent?.children ?? [];
      const before = sib[sib.indexOf(h) - 1];
      if (!before || isHeading(before)) return [];
      const pill = [before, ...before.children].find(
        (e) => e.name === "Badge" || /(?<![\w-])rounded-full(?![\w-])/.test(classes(e)) && /(?<![\w-])text-(?:xs|sm)(?![\w-])/.test(classes(e))
      );
      return pill && textOf(pill) ? [{ pos: pill.pos, message: "A pill badge sits on top of the headline." }] : [];
    })
  },
  {
    id: "accent-word",
    level: "hint",
    fix: "Set the whole headline in one colour and one style.",
    find: (c) => c.elements.filter((e) => /^(span|em|i|strong|mark|b)$/.test(e.name) && e.texts.length).filter((e) => {
      const h = within(e, isHeading);
      if (!h || !/^h[1-3]$/.test(h.name) || textOf(h) === textOf(e)) return false;
      return /^(em|i|mark)$/.test(e.name) || /(?<![\w-])(?:text-(?:brand|primary|success|info|warning|destructive|transparent|chart)|italic|font-serif|bg-clip-text)/.test(
        classes(e)
      );
    }).map((e) => ({
      pos: e.pos,
      message: `${quote(textOf(e))} is set apart from the rest of the headline.`
    }))
  },
  {
    id: "equal-cards",
    level: "hint",
    fix: "Use a list, a table, or one big and two small. Equal cards are for equal things, such as search results.",
    find: (c) => {
      const flat = (e) => e.children.flatMap(
        (ch) => /^(div|span|CardHeader|CardContent|header)$/.test(ch.name) ? flat(ch) : [ch]
      );
      const card = (e) => {
        const inner = flat(e);
        return inner.length === 3 && (isIcon(inner[0]) || /\.(icon|Icon)$|^Icon$/.test(inner[0].name)) && /^(h[2-6]|CardTitle)$/.test(inner[1].name) && /^(p|CardDescription)$/.test(inner[2].name);
      };
      return c.elements.flatMap((e) => {
        const cards = e.children.filter(card);
        const row = /(?<![\w])grid-cols-[2-4]\b/.test(classes(e));
        const n = cards.length;
        if (n >= 3 || n === 1 && row && cards[0]?.repeated)
          return [
            {
              pos: cards[0].pos,
              message: "A row of equal cards, each an icon, a title and a sentence."
            }
          ];
        return [];
      });
    }
  },
  {
    id: "nested-panel",
    level: "hint",
    fix: "Keep the outer panel. Separate what is inside with space or a divider.",
    find: (c) => c.elements.filter((e) => isPanel(e) && within(e, (p) => isPanel(p) || isPopup(p)) && !e.host).filter((e) => isPanel(within(e, (p) => isPanel(p) || isPopup(p)))).map((e) => ({ pos: e.pos, message: "A panel inside a panel." }))
  },
  {
    id: "hover-lift",
    level: "hint",
    fix: "If a click does something, change the background a little: hover:bg-muted. If not, no hover at all.",
    find: (c) => every(
      c.code,
      new RegExp(`${EDGE}hover:(?:-translate-y-[\\w[\\].]+|scale-(?:1\\d\\d|\\[1\\.[^\\]]+\\]))`, "g"),
      (m) => ({
        pos: m.index,
        message: `${m[0]} makes the thing jump when the pointer passes over it.`
      })
    )
  },
  {
    id: "glow",
    level: "hint",
    fix: "Take it out. Let a real picture or the product be the loud thing.",
    find: (c) => c.elements.filter(
      (e) => /(?<![\w-])blur-(?:2xl|3xl|\[\d{2,}px\])/.test(classes(e)) && /(?<![\w-])absolute(?![\w-])/.test(classes(e))
    ).map((e) => ({ pos: e.pos, message: "A blurred blob of colour as decoration." }))
  },
  {
    id: "emoji-icon",
    level: "hint",
    fix: "Use a Phosphor icon if it adds meaning. Otherwise use no icon.",
    find: (c) => {
      if (!isMarkup(c)) return [];
      const lead = new RegExp("^(?:\\p{Emoji_Presentation}|\\p{Extended_Pictographic}\\uFE0F)", "u");
      const texts = [...c.elements.flatMap((e) => e.texts), ...c.strings];
      const seen = /* @__PURE__ */ new Set();
      return texts.flatMap((t) => {
        const m = lead.exec(t.text.trim());
        if (!m || seen.has(t.pos)) return [];
        seen.add(t.pos);
        return [{ pos: t.pos, message: `${m[0]} is used as an icon. It looks different on every device.` }];
      });
    }
  },
  {
    id: "end-arrow",
    level: "hint",
    fix: "End on the word. The link already says it goes somewhere.",
    find: (c) => c.elements.filter((e) => isLink(e) || isButton(e)).flatMap((e) => {
      const t = textOf(e);
      return new RegExp("\\p{L}.*(?:→|↗|➜|›|»|->|>>)\\s*$", "u").test(t) ? [{ pos: e.pos, message: `${quote(t)} ends with an arrow.` }] : [];
    })
  },
  {
    id: "dot-meta",
    level: "hint",
    fix: 'Use space, a line each, or a sentence: "Lisbon, 4 days ago".',
    find: (c) => {
      if (!isMarkup(c)) return [];
      const skip = /^(li|code|pre|title)$/;
      const texts = c.elements.flatMap((e) => skip.test(e.name) ? [] : e.texts);
      const seen = new Set(
        c.elements.flatMap((e) => e.name === "title" || !skip.test(e.name) ? e.texts : []).map((t) => t.pos)
      );
      const titled = (pos) => /(document\.title\s*=|<title>)[^;\n<]*$/.test(c.code.slice(0, pos));
      const all = [...texts, ...c.strings.filter((s) => !seen.has(s.pos))];
      return all.filter(
        (t) => /(?:^|\S\s?)[·•](?:\s?\S|$)/.test(t.text) && !/^[•·]{2,}$/.test(t.text.replace(/\s/g, ""))
      ).filter((t) => !titled(t.pos)).map((t) => ({ pos: t.pos, message: "Bits of small text joined with dots." }));
    }
  },
  {
    id: "step-numbers",
    level: "hint",
    fix: "Number only real steps, as a list with plain 1, 2, 3.",
    find: (c) => {
      if (!isMarkup(c)) return [];
      const all = [...c.elements.flatMap((e) => e.texts), ...c.strings];
      const at = ["01", "02", "03"].map((n) => all.find((t) => t.text.trim() === n));
      const months = all.some((t) => t.text.trim() === "07");
      return at.every(Boolean) && !months ? [{ pos: at[0].pos, message: "01, 02, 03 used as decoration." }] : [];
    }
  },
  {
    id: "sales-words",
    level: "hint",
    fix: "Say what it does, in words the person uses.",
    find: (c) => inCopy(
      c,
      /\bseamless(?:ly)?\b|\belevates?\b|\beffortless(?:ly)?\b|\bpowerful\b|\bsupercharge\w*|\brevolution(?:ize|ary)\w*|\bgame[- ]chang\w+|\bcutting[- ]edge\b|\bblazing(?:ly)?[- ]fast\b|\bnext[- ]level\b|\bunlock\w*\s+(?:(?:the|your|new|full|true|its)\s+)*(?:power|potential|growth|possibilit\w+|value|insights?|productivity|creativity)\b|\bnot just\b[^.]{2,60}\b(?:but|it'?s)\b|\boops\b/gi,
      (m) => ({ pos: m.index, message: `${quote(m[0])} says nothing about the product.` })
    )
  },
  {
    id: "vague-label",
    level: "hint",
    fix: 'Name what happens: "Send invoice", "Read the install guide".',
    find: (c) => c.elements.filter((e) => (isButton(e) || isLink(e)) && !e.dynamic).filter(
      (e) => /^(?:get started|learn more|read more|click here|submit|explore|discover more)[\s→.!]*$/i.test(
        textOf(e)
      )
    ).map((e) => ({ pos: e.pos, message: `${quote(textOf(e))} could be on any page.` }))
  },
  {
    id: "invented-proof",
    level: "hint",
    fix: "Leave it out unless it is real. If it is, mark the line: design-ok: and where it comes from.",
    find: (c) => inCopy(
      c,
      /\b(?:trusted|loved|used) by (?:[\d,.]+k?\+?|thousands|hundreds|millions|teams|developers|leading|the world)\b|\b[\d,.]+\s?[km]?\+\s+(?:happy |active )?(?:users|customers|teams|developers|companies|downloads|projects|creators)\b|\b99\.9+%|★{4,}|\b[45](?:\.\d)?\/5\b|\bwhat (?:our|people|customers|users) (?:\w+ )?(?:say|are saying)\b/gi,
      (m) => ({ pos: m.index, message: `${quote(m[0])} reads like made-up proof.` })
    )
  },
  {
    id: "two-primaries",
    level: "hint",
    fix: 'Keep the one the screen exists for. Give the others variant="secondary" or "outline".',
    find: (c) => {
      if (!/^[jt]sx$|^astro$/.test(c.ext) || isPart(c) || isShowcase(c)) return [];
      return views(c).flatMap((els) => {
        const seen = [];
        const out = [];
        for (const e of els) {
          if (e.name !== "Button" || e.spread || e.repeated || e.host || within(e, isPopup)) continue;
          const v = attr(e, "variant");
          if (v && !/^['"]?(?:primary|default)['"]?$/.test(v.value)) continue;
          const label = textOf(e);
          const before = seen.filter((s) => !apart(s, e));
          seen.push(e);
          if (before.length && !before.some((s) => textOf(s) === label))
            out.push({
              pos: e.pos,
              message: `${quote(label || "This button")} is another primary button in the same view.`
            });
        }
        return out;
      });
    }
  }
];

// packages/check/src/index.ts
var EXTENSIONS = ["tsx", "jsx", "astro", "html", "css", "vue", "svelte"];
var TELLS = 3;
function excused(src) {
  const lines = /* @__PURE__ */ new Set();
  let all = false;
  src.split("\n").forEach((l, i) => {
    const m = /design-ok(-file)?:\s*[^\s*}>-]/.exec(l);
    if (!m) return;
    if (m[1]) all = true;
    lines.add(i + 1);
    if (/^\s*(?:\{\s*)?(?:\/\/|\/\*|<!--)/.test(l)) lines.add(i + 2);
  });
  return { all, lines };
}
function check(src, file = "code.tsx", options = {}) {
  const path = file.replaceAll("\\", "/");
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  const ok = excused(src);
  if (ok.all || /^\/\* Generated by packages\/tokens/.test(src))
    return { file, findings: [], machineMade: false };
  const doc = read(src, /^(html|vue|svelte|astro)$/.test(ext));
  const context = { ...doc, path, ext, parts: new Set(options.parts) };
  const starts = [0];
  for (let i = src.indexOf("\n"); i >= 0; i = src.indexOf("\n", i + 1)) starts.push(i + 1);
  const seen = /* @__PURE__ */ new Set();
  const findings = rules.flatMap(
    (r) => r.find(context).map((h) => {
      const line = starts.findLastIndex((s) => s <= h.pos) + 1;
      const column = h.pos - (starts[line - 1] ?? 0) + 1;
      return { file, line, column, rule: r.id, level: r.level, message: h.message, fix: h.fix ?? r.fix };
    })
  ).filter((f) => {
    const key = `${f.rule}:${f.line}:${f.column}`;
    if (ok.lines.has(f.line) || seen.has(key)) return false;
    seen.add(key);
    return true;
  }).sort((a, b) => a.line - b.line || a.column - b.column);
  const tells = new Set(findings.filter((f) => f.level === "hint").map((f) => f.rule));
  return { file, findings, machineMade: tells.size >= TELLS };
}
var passed = (results2) => results2.every((r) => !r.machineMade && r.findings.every((f) => f.level !== "error"));
function report(results2, checked = results2.length) {
  const out = [];
  for (const r of results2) {
    if (!r.findings.length) continue;
    const told = /* @__PURE__ */ new Set();
    for (const f of r.findings) {
      out.push(`${f.file}:${f.line}:${f.column}  ${f.level}  ${f.rule}
    ${f.message}`);
      if (!told.has(f.fix)) out.push(`    Instead: ${f.fix}`);
      told.add(f.fix);
    }
    if (r.machineMade) {
      const tells = [...new Set(r.findings.filter((f) => f.level === "hint").map((f) => f.rule))];
      out.push(`${r.file}  reads as machine-made: ${tells.join(", ")} together.`);
    }
    out.push("");
  }
  const count = (l) => results2.reduce((n, r) => n + r.findings.filter((f) => f.level === l).length, 0);
  const [errors, hints, made] = [count("error"), count("hint"), results2.filter((r) => r.machineMade).length];
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  out.push(
    errors || hints ? `${plural(checked, "file")}: ${plural(errors, "error")}, ${plural(hints, "hint")}${made ? `, ${plural(made, "file")} reading as machine-made` : ""}. ${passed(results2) ? "Passes." : "Fix the errors, and what reads as machine-made."}` : `${plural(checked, "file")}: nothing breaks the design rules.`
  );
  return out.join("\n");
}

// packages/check/bin/check.ts
var HELP = `Finds what breaks the Kulfi UI design rules.

  check-design [paths]   files or folders, the current folder when left out
  --json                 the same as data
  --rules                list the rules

Skip a line with a comment that says why: // design-ok: photo needs a fixed scrim
Skip a file with: design-ok-file: why`;
var SKIP = /^(node_modules|dist|build|out|coverage|vendor|shots|target)$|^\./;
var UI = [
  "src/components/ui",
  "components/ui",
  "app/components/ui",
  "src/lib/components/ui",
  "registry/components/ui"
];
var foreign = (path) => path !== "." && existsSync(join(path, ".git"));
function walk(path, found, top = true) {
  if (!top && lstatSync(path).isSymbolicLink() && (!existsSync(path) || statSync(path).isDirectory())) return;
  if (statSync(path).isDirectory()) {
    if (!top && foreign(path)) return;
    for (const name of readdirSync(path).sort()) if (!SKIP.test(name)) walk(join(path, name), found, false);
  } else if (EXTENSIONS.includes(extname(path).slice(1)) && !/\.(gen|min|test|spec)\./.test(basename(path)))
    found.push(path);
}
function chosen(dir) {
  try {
    const { ui } = JSON.parse(readFileSync(join(dir, "components.json"), "utf8")).aliases;
    const path = String(ui).replace(/^[@~]\//, "");
    return [join(dir, "src", path), join(dir, path)];
  } catch {
    return [];
  }
}
var known = /* @__PURE__ */ new Map();
var homes = /* @__PURE__ */ new Set();
function partsNear(dir) {
  const hit = known.get(dir);
  if (hit) return hit;
  const ui = [...chosen(dir), ...UI.map((p) => join(dir, p))].find(existsSync);
  if (ui) homes.add(resolve(ui));
  const up = dirname(dir);
  const parts = ui ? readdirSync(ui).map((f) => f.replace(/\.\w+$/, "")) : up === dir || existsSync(join(dir, ".git")) ? [] : partsNear(up);
  known.set(dir, parts);
  return parts;
}
var args = process.argv.slice(2);
var flags = args.filter((a) => a.startsWith("-"));
var unknown = flags.filter((f) => !["--json", "--rules", "--help", "-h"].includes(f));
if (unknown.length) {
  console.error(`Unknown option ${unknown[0]}

${HELP}`);
  process.exit(2);
}
if (flags.includes("--help") || flags.includes("-h")) {
  console.log(HELP);
  process.exit(0);
}
if (flags.includes("--rules")) {
  console.log(rules.map((r) => `${r.id.padEnd(18)}${r.level.padEnd(7)}${r.fix}`).join("\n"));
  process.exit(0);
}
var paths = args.filter((a) => !a.startsWith("-"));
var files = [];
for (const p of paths.length ? paths : ["."]) {
  if (!existsSync(p)) {
    console.error(`${p} does not exist`);
    process.exit(2);
  }
  walk(p, files);
}
if (!files.length) {
  console.error(
    `Nothing to check: there are no ${EXTENSIONS.join(", ")} files in ${paths.join(", ") || "this folder"}.`
  );
  process.exit(2);
}
var results = [...new Set(files)].map((f) => {
  const dir = dirname(resolve(f));
  const parts = partsNear(dir);
  return check(readFileSync(f, "utf8"), relative(".", f) || f, { parts: homes.has(dir) ? [] : parts });
});
if (flags.includes("--json"))
  console.log(
    JSON.stringify(
      { passed: passed(results), files: files.length, results: results.filter((r) => r.findings.length) },
      null,
      2
    )
  );
else console.log(report(results));
process.exitCode = passed(results) ? 0 : 1;
