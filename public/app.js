const $ = (selector) => document.querySelector(selector);
const setDark = (dark) => {
  document.documentElement.classList.toggle("dark", dark);
  $("#theme").setAttribute("aria-pressed", String(dark));
};
setDark(document.documentElement.classList.contains("dark"));
$("#theme").onclick = () => {
  const dark = !document.documentElement.classList.contains("dark");
  setDark(dark);
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {}
};

function menu(open) {
  $("#nav").classList.toggle("open", open);
  $("#menu").setAttribute("aria-expanded", String(open));
}
$("#menu").onclick = () => menu(!$("#nav").classList.contains("open"));
const sidebar = $(".side details");
if (sidebar) {
  const small = matchMedia("(max-width: 800px)");
  const resize = () => {
    sidebar.open = !small.matches;
    const current = sidebar.querySelector("[aria-current]");
    if (current && sidebar.open) $(".side").scrollTop = current.offsetTop - 100;
  };
  resize();
  small.onchange = resize;
}

const dialog = $("#search-dialog");
const field = dialog.querySelector("input");
const results = $("#results");
let entries;
let submitted = false;
dialog.onclose = () => {
  submitted = false;
};
function search() {
  const query = field.value.trim().toLowerCase();
  results.replaceChildren();
  if (!entries) return;
  const matches = entries.filter(([name, group]) =>
    query.split(/\s+/).every((word) => (name + " " + group).toLowerCase().includes(word)),
  );
  if (query) matches.sort(([a], [b]) => rank(b) - rank(a));
  function rank(name) {
    const s = name.toLowerCase();
    return s === query ? 3 : s.startsWith(query) ? 2 : s.includes(query) ? 1 : 0;
  }
  for (const [name, group, href] of matches.slice(0, 30)) {
    const link = document.createElement("a");
    link.href = href;
    link.textContent = name;
    const category = document.createElement("small");
    category.textContent = group;
    link.append(category);
    link.onclick = () => dialog.close();
    results.append(link);
  }
  if (!matches.length) results.textContent = "No matches. Try a topic like routing or a method like json.";
  results.scrollTop = 0;
  if (submitted && dialog.open) {
    submitted = false;
    results.querySelector("a")?.click();
  }
}
$("#search").onclick = async () => {
  menu(false);
  dialog.showModal();
  field.select();
  if (!entries) {
    results.textContent = "Loading documentation…";
    try {
      const response = await fetch("/search.json");
      if (!response.ok) throw Error();
      entries = await response.json();
    } catch {
      results.textContent = "Search couldn’t load. Check your connection and reopen search.";
      return;
    }
  }
  search();
};
field.oninput = () => {
  submitted = false;
  if (entries) search();
};
field.onkeydown = (e) => {
  if (e.key === "Enter" && !e.isComposing) {
    e.preventDefault();
    if (entries) results.querySelector("a")?.click();
    else submitted = true;
  }
};
dialog.onkeydown = (e) => {
  if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
  e.preventDefault();
  const current = results.querySelector(":focus");
  if (e.key === "ArrowDown") (current?.nextElementSibling || results.firstElementChild)?.focus();
  else (current?.previousElementSibling || field).focus();
};
const shortcuts = $("#shortcuts");
const vim = $("#vim");
try {
  vim.checked = localStorage.getItem("vim") !== "off";
} catch {}
vim.onchange = () => {
  try {
    localStorage.setItem("vim", vim.checked ? "on" : "off");
  } catch {}
};
$("#keyboard").onclick = () => {
  menu(false);
  shortcuts.showModal();
};
for (const modal of [dialog, shortcuts]) {
  modal.onclick = (e) => {
    if (e.target === modal) modal.close();
  };
}

let gDeadline = 0;
let hints = [];
function cancelKeys() {
  gDeadline = 0;
  if (!hints.length) return;
  for (const { label } of hints) label.remove();
  hints = [];
}
addEventListener("blur", cancelKeys);
addEventListener("pointerdown", cancelKeys);
addEventListener("resize", cancelKeys);
// Not a pending "g": the scroll event of "G" can arrive after it.
addEventListener("scroll", () => hints.length && cancelKeys(), true);

function showHints() {
  const keys = "asdfghjklqwertyuiopzxcvbnm";
  for (const link of document.links) {
    for (const rect of link.getClientRects()) {
      // Hit testing excludes links clipped by the sidebar or behind the sticky header.
      const x = Math.max(0, rect.left) + 2;
      const y = rect.top + rect.height / 2;
      if (x >= innerWidth || y < 0 || y >= innerHeight || !link.contains(document.elementFromPoint(x, y))) continue;
      const label = document.createElement("span");
      label.className = "link-hint";
      label.ariaHidden = "true";
      const above = link.closest("header, footer, p, li, .meta-bar");
      label.style.left = Math.max(0, Math.min(x - (above ? 6 : 30), innerWidth - 30)) + "px";
      label.style.top = Math.max(0, Math.min(y - (above ? 28 : 10), innerHeight - 20)) + "px";
      hints.push({ link, label });
      break;
    }
  }
  for (const [i, { label }] of hints.entries()) {
    const prefix = hints.length > keys.length ? keys[Math.floor(i / keys.length)] : "";
    label.textContent = prefix + keys[i % keys.length];
    document.body.append(label);
  }
}
function followHint(key) {
  hints = hints.filter(({ label }) => {
    if (label.textContent.startsWith(key)) {
      label.textContent = label.textContent.slice(1);
      return true;
    }
    label.remove();
    return false;
  });
  const match = hints.find(({ label }) => !label.textContent);
  if (match) {
    cancelKeys();
    match.link.click();
  }
}

const motions = {
  j: () => scrollBy(0, 64),
  k: () => scrollBy(0, -64),
  d: () => scrollBy(0, innerHeight / 2),
  u: () => scrollBy(0, -innerHeight / 2),
  gg: () => scrollTo(0, 0),
  G: () => scrollTo(0, document.documentElement.scrollHeight),
  h: () => $('a[rel="prev"]')?.click(),
  l: () => $('a[rel="next"]')?.click(),
  f: showHints,
  "/": () => $("#search").click(),
  "?": () => $("#keyboard").click(),
};
document.addEventListener("keydown", (e) => {
  if (e.defaultPrevented || e.isComposing) return;
  if (e.key === "Escape") menu(false);
  if (shortcuts.open) return;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    cancelKeys();
    $("#search").click();
    return;
  }
  if (
    e.altKey || e.metaKey || e.ctrlKey || dialog.open ||
    e.target.isContentEditable || e.target.closest("input, textarea, select, [role=textbox]")
  ) {
    cancelKeys();
    return;
  }
  if ($(".presentation") && ["ArrowRight", "ArrowLeft"].includes(e.key)) {
    cancelKeys();
    if (e.key === "ArrowRight") motions.l();
    else motions.h();
    return;
  }
  if (!vim.checked || e.key === "Shift") return;
  if (hints.length && e.key.length === 1) {
    e.preventDefault();
    if (!e.repeat) followHint(e.key.toLowerCase());
    return;
  }
  const key = e.key === "g" && performance.now() < gDeadline ? "gg" : e.key;
  cancelKeys();
  if (key === "g") {
    if (!e.repeat) gDeadline = performance.now() + 1000;
    return;
  }
  if (!Object.hasOwn(motions, key)) return;
  e.preventDefault();
  if (!e.repeat || ["j", "k", "d", "u"].includes(key)) motions[key]();
});

function show(out, text) {
  const span = document.createElement("span");
  span.textContent = text;
  out.replaceChildren(span);
}
const run = $("#run");
if (run)
  run.onclick = async () => {
    const out = $(".catch output");
    $(".catch").classList.remove("caught");
    run.disabled = true;
    out.textContent = "Sending request…";
    try {
      const response = await fetch("/hello/Ada");
      if (!response.ok) throw Error();
      show(out, response.status + " OK   " + JSON.stringify(await response.json()));
      $(".catch").classList.add("caught");
    } catch {
      out.textContent = "Request failed. Run the example again.";
    } finally {
      run.disabled = false;
    }
  };

const echo = $("#echo");
if (echo) {
  const out = echo.nextElementSibling;
  const field = echo.elements.text;
  const wire = $("#ws-wire");
  const status = $("#ws-status");
  let socket;
  let sentAt = 0;
  let idleTimer;
  const setWire = (state, text) => {
    if (!wire) return;
    wire.classList.remove("ws-idle", "ws-sending", "ws-active", "ws-closed");
    wire.classList.add(state);
    if (status) status.textContent = text;
  };
  const sendNow = () => {
    clearTimeout(idleTimer);
    sentAt = performance.now();
    setWire("ws-sending", "sending…");
    socket.send(field.value);
  };
  echo.onsubmit = (e) => {
    e.preventDefault();
    if (socket?.readyState === WebSocket.OPEN) return sendNow();
    if (socket?.readyState === WebSocket.CONNECTING) return;
    out.textContent = "Connecting…";
    setWire("ws-sending", "connecting…");
    socket = new WebSocket(location.origin.replace(/^http/, "ws") + "/echo");
    socket.onopen = sendNow;
    socket.onmessage = ({ data }) => {
      const ms = Math.max(0.1, performance.now() - sentAt);
      const label = ms < 1 ? "<1 ms" : `${ms.toFixed(1)} ms`;
      show(out, data);
      setWire("ws-active", `echoed · ${label}`);
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        if (socket?.readyState === WebSocket.OPEN) setWire("ws-idle", "idle · 0 workers held");
      }, 2400);
    };
    socket.onclose = () => {
      clearTimeout(idleTimer);
      out.textContent = "Connection closed. Send the message again.";
      setWire("ws-closed", "closed");
    };
  };
}

const sweepLab = $("#sweep-lab");
if (sweepLab) {
  const cells = [...sweepLab.querySelectorAll(".sweep-cell")];
  const plainCells = cells.filter((cell) => cell.dataset.plain);
  const toggle = $("#sweep-tx");
  const out = $("#sweep-out");
  const initial = plainCells.find((cell) => cell.dataset.call.includes("receipts") && cell.dataset.fault === "dropped");
  let selected = initial;
  let tx = false;
  const counts = (cell) => (tx ? cell.dataset.tx : cell.dataset.plain).split("/");
  const broken = (cell) => {
    const [orders, receipts] = counts(cell);
    return orders !== receipts;
  };
  const render = () => {
    const shown = tx ? cells : plainCells;
    for (const cell of cells) cell.closest("tr").hidden = !shown.includes(cell);
    for (const cell of shown) {
      const fail = broken(cell);
      cell.classList.toggle("is-fail", fail);
      cell.setAttribute("aria-pressed", String(cell === selected));
      cell.ariaLabel = `${cell.dataset.fault} at ${cell.dataset.call}: ${fail ? "receipt lost" : "data intact"}`;
    }
    toggle.textContent = tx ? "Remove transaction" : "Wrap in transaction";
  };
  const report = () => {
    const { fault, call } = selected.dataset;
    const [orders, receipts] = counts(selected);
    const failures = plainCells.filter(broken).length;
    const line = document.createElement("span");
    const total = document.createElement("small");
    if (broken(selected)) {
      const step = call.includes("receipts") ? 1 : 0;
      line.className = "fail";
      line.textContent = `sweep: step ${step}, ${fault} at ${call}: MissingReceipt`;
    } else line.textContent = `${fault} at ${call}: orders ${orders}, receipts ${receipts}`;
    total.textContent = tx
      ? `All ${cells.length} faults keep orders and receipts equal`
      : `sweep: ${failures} of ${plainCells.length} faults broke the case`;
    out.className = tx ? "passed" : "failed";
    out.replaceChildren(line, total);
  };
  for (const cell of cells)
    cell.onclick = () => {
      selected = cell;
      render();
      report();
    };
  toggle.onclick = () => {
    tx = !tx;
    if (!tx && !selected.dataset.plain) selected = initial;
    render();
    report();
  };
  render();
}

const benchBox = $("#bench-box");
if (benchBox) {
  const tabs = [...benchBox.querySelectorAll('[role="tab"]')];
  const panels = [...benchBox.querySelectorAll('[role="tabpanel"]')];
  const select = (tab, moveFocus) => {
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    }
    for (const p of panels) p.hidden = p.id !== tab.getAttribute("aria-controls");
    if (moveFocus) tab.focus();
  };
  for (const [i, tab] of tabs.entries()) {
    tab.tabIndex = i === 0 ? 0 : -1;
    tab.onclick = () => select(tab, false);
    tab.onkeydown = (e) => {
      if (e.key === "ArrowRight") select(tabs[(i + 1) % tabs.length], true);
      if (e.key === "ArrowLeft") select(tabs[(i - 1 + tabs.length) % tabs.length], true);
      if (e.key === "Home") select(tabs[0], true);
      if (e.key === "End") select(tabs[tabs.length - 1], true);
    };
  }
}

function highlight(code) {
  const tokens =
    /("(?:\\.|[^"\\])*"|\/\/.*|\b(?:const|var|fn|pub|try|defer|return|if|else|catch|orelse|test)\b|@\w+|\b(?:void|bool|u\d+|i\d+|[A-Z]\w*)\b|\b\w+(?=\())/g;
  const raw = code.textContent.trimEnd();
  code.replaceChildren();
  for (const line of raw.split("\n")) {
    const row = document.createElement("span");
    for (const [i, part] of line.split(tokens).entries()) {
      if (i % 2 === 0) {
        row.append(part);
        continue;
      }
      const token = document.createElement("span");
      token.className = part.startsWith('"')
        ? "string"
        : part.startsWith("//")
          ? "comment"
          : /^(?:void|bool|[ui]\d+|[A-Z])/.test(part)
            ? "type"
            : /^(?:const|var|fn|pub|try|defer|return|if|else|catch|orelse|test)$/.test(part)
              ? "keyword"
              : "function";
      token.textContent = part;
      row.append(token);
    }
    code.append(row, "\n");
  }
  code.lastChild.remove();
}
function copyButton(code, label) {
  const raw = code.textContent.trimEnd();
  const button = $("#copy").content.firstElementChild.cloneNode(true);
  if (label) button.title = button.ariaLabel = label;
  let reset;
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(raw);
      button.lastChild.textContent = "Copied";
      button.classList.add("copied");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      button.lastChild.textContent = "Selected";
    }
    clearTimeout(reset);
    reset = setTimeout(() => {
      button.lastChild.textContent = "";
      button.classList.remove("copied");
    }, 1800);
  };
  return button;
}
for (const pre of document.querySelectorAll("pre")) {
  const code = pre.querySelector("code");
  if (!code) continue;
  const button = copyButton(code);
  const demo = pre.closest(".demo");
  if (demo) demo.querySelector(".filename").append(button);
  else {
    const box = document.createElement("div");
    box.className = "snippet";
    pre.replaceWith(box);
    box.append(pre, button);
  }
}
for (const row of document.querySelectorAll(".install div"))
  row.append(copyButton(row.querySelector("code"), `Copy ${row.querySelector("dt").textContent} install command`));
document.querySelectorAll("code.language-zig").forEach(highlight);

const outline = [...document.querySelectorAll(".toc a")];
if (outline.length) {
  const targets = outline.map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))));
  let current;
  const track = () => {
    const atEnd = scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    // The last sections cannot reach the top, so trust the link the reader followed while it is visible.
    const followed = outline.findIndex((link) => link.hash === location.hash);
    const passed = atEnd
      ? targets[followed]?.getBoundingClientRect().top >= 0
        ? followed
        : targets.length - 1
      : targets.findLastIndex((target) => target.getBoundingClientRect().top < 140);
    const link = outline[Math.max(passed, 0)];
    if (link === current) return;
    current?.removeAttribute("aria-current");
    current = link;
    link.setAttribute("aria-current", "location");
    const box = $(".toc");
    if (link.offsetTop < box.scrollTop || link.offsetTop + link.offsetHeight > box.scrollTop + box.clientHeight)
      box.scrollTop = link.offsetTop - box.clientHeight / 2;
  };
  track();
  addEventListener("scroll", track, { passive: true });
  addEventListener("hashchange", track);
}
