const $ = (selector) => document.querySelector(selector);
const setDark = (dark) => {
  document.documentElement.classList.toggle("dark", dark);
  $("#theme").setAttribute("aria-pressed", String(dark));
};
try {
  setDark(localStorage.getItem("theme") === "dark");
} catch {}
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

const dialog = $("dialog");
const field = $("dialog input");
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
  if (e.key === "Enter") {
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
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") menu(false);
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    $("#search").click();
  }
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
  let socket;
  echo.onsubmit = (e) => {
    e.preventDefault();
    if (socket?.readyState === WebSocket.OPEN) return socket.send(field.value);
    if (socket?.readyState === WebSocket.CONNECTING) return;
    out.textContent = "Connecting…";
    socket = new WebSocket(location.origin.replace(/^http/, "ws") + "/echo");
    socket.onopen = () => socket.send(field.value);
    socket.onmessage = ({ data }) => show(out, data);
    socket.onclose = () => (out.textContent = "Connection closed. Send the message again.");
  };
}

for (const pre of document.querySelectorAll("pre")) {
  const code = pre.querySelector("code");
  if (!code) continue;
  const raw = code.textContent.trimEnd();
  const demo = pre.closest(".demo");
  if (code.classList.contains("language-zig")) {
    code.replaceChildren();
    const tokens =
      /("(?:\\.|[^"\\])*"|\/\/.*|\b(?:const|var|fn|pub|try|defer|return|if|else|catch|orelse|test)\b|@\w+|\b(?:void|bool|u\d+|i\d+|[A-Z]\w*)\b|\b\w+(?=\())/g;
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
  const button = $("#copy").content.firstElementChild.cloneNode(true);
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(raw);
      button.lastChild.textContent = "Copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      button.lastChild.textContent = "Selected";
    }
    setTimeout(() => (button.lastChild.textContent = ""), 1800);
  };
  if (demo) demo.querySelector(".filename").append(button);
  else {
    const box = document.createElement("div");
    box.className = "snippet";
    pre.replaceWith(box);
    box.append(pre, button);
  }
}

if ($(".presentation"))
  document.addEventListener("keydown", (e) => {
    if (dialog.open || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === "ArrowRight") $('a[rel="next"]').click();
    if (e.key === "ArrowLeft") $('a[rel="prev"]').click();
  });
