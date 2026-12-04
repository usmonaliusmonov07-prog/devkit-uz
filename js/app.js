import { formatJSON, minifyJSON, validateJSON, encodeBase64, decodeBase64, encodeURL, decodeURL, sha256, generateUUIDs, generatePassword, diffLines } from "./core.js";

const $ = id => document.getElementById(id);
const dict = {
  uz: {
    privacy: "● Ma'lumotlar brauzeringizda qoladi", tools: "VOSITALAR", searchLabel: "Vositalarni qidirish",
    search: "🔎 Vosita qidirish...", json: "JSON Formatter", base64: "Base64 Encoder", url: "URL Encoder",
    hash: "SHA-256 Hash", uuid: "UUID Generator", password: "Password Generator", diff: "Text Compare",
    local: "Local-first • Hisob talab qilinmaydi", eyebrow: "OCHIQ KODLI • BEPUL • MAXFIY",
    hero: "Dasturchining kundalik ish qurollari.",
    sub: "JSON, matn va kod bilan tezroq ishlang. Hisob ochish shart emas — barcha vositalar brauzeringizda ishlaydi.",
    workspace: "ISH MAYDONI", offline: "Brauzerda qayta ishlanadi", jsonTag: "Format • Siqish • Tekshirish",
    input: "Kirish", result: "Natija", format: "Formatlash", minify: "Siqish", validate: "Tekshirish",
    sample: "Namuna", copy: "⧉ Nusxalash", encode: "Kodlash", decode: "Dekodlash", generate: "Yaratish",
    hashHint: "Matndan SHA-256 xesh hisoblang. Bu parol saqlash uchun maxsus algoritm emas.",
    quantity: "Soni (1–25)", secure: "Kriptografik xavfsiz", length: "Uzunligi",
    upper: "Katta harflar (A-Z)", lower: "Kichik harflar (a-z)", digits: "Raqamlar (0-9)",
    symbols: "Belgilar (!@#...)", pwHint: "Parol serverga yuborilmaydi. Xavfsiz joyda saqlang.",
    line: "Satrma-satr farq", original: "Asl matn", modified: "Yangi matn", compare: "Taqqoslash",
    diffHint: "Har bir matn 150 qatordan oshmasligi kerak.",
    help: "Hech qanday matn serverga yuborilmaydi. Faqat til va mavzu sozlamalari eslab qolinadi.",
    footer: "Ochiq kod. Dasturchilar uchun yaratilgan.",
    ready: "Bajarildi!", copied: "Nusxalandi!", empty: "Natija hozircha bo'sh", error: "Xatolik: ",
    noTools: "Vosita topilmadi", jsonValid: "✓ JSON to'g'ri", jsonInvalid: "✕ JSON noto'g'ri: ",
    choose: "Kamida bitta belgi turini tanlang", diffSame: "Matnlar bir xil", diffEmpty: "Matn kiriting"
  },
  en: {
    privacy: "● Your data stays in your browser", tools: "TOOLS", searchLabel: "Search tools",
    search: "🔎 Search tools...", json: "JSON Formatter", base64: "Base64 Encoder", url: "URL Encoder",
    hash: "SHA-256 Hash", uuid: "UUID Generator", password: "Password Generator", diff: "Text Compare",
    local: "Local-first • No account needed", eyebrow: "OPEN SOURCE • FREE • PRIVATE",
    hero: "Everyday tools for developers.",
    sub: "Work faster with JSON, text and code. No sign-up needed — everything runs in your browser.",
    workspace: "WORKSPACE", offline: "Client-side processing", jsonTag: "Format • Minify • Validate",
    input: "Input", result: "Output", format: "Format", minify: "Minify", validate: "Validate",
    sample: "Sample", copy: "⧉ Copy", encode: "Encode", decode: "Decode", generate: "Generate",
    hashHint: "Compute a SHA-256 hash. Not a password storage algorithm.",
    quantity: "Quantity (1–25)", secure: "Cryptographically secure", length: "Length",
    upper: "Uppercase (A-Z)", lower: "Lowercase (a-z)", digits: "Numbers (0-9)",
    symbols: "Symbols (!@#...)", pwHint: "Your password is not sent to a server. Store it securely.",
    line: "Line-by-line diff", original: "Original text", modified: "Modified text", compare: "Compare",
    diffHint: "Maximum 150 lines per text input.",
    help: "No input text is sent to a server. Only language and theme preferences are remembered.",
    footer: "Open source. Built for developers, by developers.",
    ready: "Done!", copied: "Copied!", empty: "Nothing to copy yet", error: "Error: ",
    noTools: "No matching tools", jsonValid: "✓ Valid JSON", jsonInvalid: "✕ Invalid JSON: ",
    choose: "Select at least one character type", diffSame: "Texts are identical", diffEmpty: "Enter some text"
  }
};
const readPref = (key, fallback) => {
  try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
};
const savePref = (key, value) => {
  try { localStorage.setItem(key, value); } catch { /* unavailable */ }
};
let lang = readPref("devkit-lang", "uz") === "en" ? "en" : "uz";
let theme = readPref("devkit-theme", "light") === "dark" ? "dark" : "light";
let toastTimer;
function t(key) { return dict[lang][key] || key; }
function toast(message) {
  const el = $("toast"); el.textContent = message; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
}
function setOutput(id, value) { $(id).textContent = value; }
function applyLocale() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-placeholder]").forEach(el => { el.placeholder = t(el.dataset.placeholder); });
  $("langToggle").textContent = lang === "uz" ? "EN" : "UZ";
  $("langToggle").setAttribute("aria-label", lang === "uz" ? "Switch to English" : "O'zbek tiliga o'tish");
  const active = document.querySelector(".tool-nav-item.active");
  if (active) $("activeToolTitle").textContent = t(active.dataset.tool);
  filterTools();
}
function applyTheme() {
  document.body.dataset.theme = theme;
  $("themeToggle").textContent = theme === "dark" ? "☀" : "☾";
  $("themeToggle").setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
}
function filterTools() {
  const query = $("toolSearch").value.trim().toLocaleLowerCase();
  document.querySelectorAll(".tool-nav-item").forEach(button => {
    button.hidden = !button.textContent.toLocaleLowerCase().includes(query);
  });
}
function selectTool(name, updateHistory = true) {
  const panel = document.querySelector('[data-panel="' + name + '"]');
  if (!panel) return;
  document.querySelectorAll("[data-panel]").forEach(p => p.hidden = p !== panel);
  document.querySelectorAll(".tool-nav-item").forEach(button => {
    const active = button.dataset.tool === name;
    button.classList.toggle("active", active);
    if (active) button.setAttribute("aria-current", "page"); else button.removeAttribute("aria-current");
  });
  $("activeToolTitle").textContent = t(name);
  if (updateHistory) {
    const url = new URL(window.location.href);
    url.searchParams.set("tool", name);
    history.replaceState(null, "", url);
  }
}
function handle(fn, outputId) {
  try {
    const result = fn();
    setOutput(outputId, result);
  } catch (error) {
    setOutput(outputId, t("error") + (error instanceof Error ? error.message : String(error)));
  }
}
document.querySelectorAll(".tool-nav-item").forEach(button => button.addEventListener("click", () => selectTool(button.dataset.tool)));
$("toolSearch").addEventListener("input", filterTools);
$("langToggle").addEventListener("click", () => { lang = lang === "uz" ? "en" : "uz"; savePref("devkit-lang", lang); applyLocale(); });
$("themeToggle").addEventListener("click", () => { theme = theme === "dark" ? "light" : "dark"; savePref("devkit-theme", theme); applyTheme(); });
$("jsonFormat").addEventListener("click", () => handle(() => formatJSON($("jsonInput").value), "jsonOutput"));
$("jsonMinify").addEventListener("click", () => handle(() => minifyJSON($("jsonInput").value), "jsonOutput"));
$("jsonValidate").addEventListener("click", () => {
  const result = validateJSON($("jsonInput").value);
  setOutput("jsonOutput", result.valid ? t("jsonValid") : t("jsonInvalid") + result.message);
});
$("jsonSample").addEventListener("click", () => {
  $("jsonInput").value = '{"project":"DevKit UZ","version":1,"tools":["JSON","Base64","SHA-256"],"openSource":true}';
  $("jsonFormat").click();
});
$("base64Encode").addEventListener("click", () => handle(() => encodeBase64($("base64Input").value), "base64Output"));
$("base64Decode").addEventListener("click", () => handle(() => decodeBase64($("base64Input").value), "base64Output"));
$("urlEncode").addEventListener("click", () => handle(() => encodeURL($("urlInput").value), "urlOutput"));
$("urlDecode").addEventListener("click", () => handle(() => decodeURL($("urlInput").value), "urlOutput"));
$("hashGenerate").addEventListener("click", async () => {
  try { setOutput("hashOutput", await sha256($("hashInput").value)); }
  catch (error) { setOutput("hashOutput", t("error") + error.message); }
});
$("uuidGenerate").addEventListener("click", () => handle(() => {
  const count = Number($("uuidCount").value);
  return generateUUIDs(count).join("\n");
}, "uuidOutput"));
$("passwordLength").addEventListener("input", () => { $("lengthValue").textContent = $("passwordLength").value; });
$("pwGenerate").addEventListener("click", () => handle(() => generatePassword(
  Number($("passwordLength").value),
  { upper: $("pwUpper").checked, lower: $("pwLower").checked, digits: $("pwDigits").checked, symbols: $("pwSymbols").checked }
), "pwOutput"));
$("diffCompare").addEventListener("click", () => {
  const root = $("diffOutput"); root.replaceChildren();
  try {
    const left = $("diffLeft").value, right = $("diffRight").value;
    if (!left && !right) { root.textContent = t("diffEmpty"); return; }
    const entries = diffLines(left, right);
    if (left === right) { root.textContent = t("diffSame"); return; }
    const fragment = document.createDocumentFragment();
    for (const entry of entries) {
      const line = document.createElement("div");
      line.className = "diff-line " + entry.type;
      const prefix = document.createElement("span");
      prefix.className = "diff-prefix";
      prefix.textContent = entry.type === "add" ? "+" : entry.type === "remove" ? "−" : " ";
      const value = document.createElement("span");
      value.textContent = entry.text || " ";
      line.append(prefix, value); fragment.append(line);
    }
    root.append(fragment);
  } catch (error) { root.textContent = t("error") + error.message; }
});
document.querySelectorAll("[data-copy]").forEach(button => button.addEventListener("click", async () => {
  const content = $(button.dataset.copy).textContent;
  if (!content) { toast(t("empty")); return; }
  try { await navigator.clipboard.writeText(content); toast(t("copied")); }
  catch { toast(t("error") + "Clipboard permission denied"); }
}));
applyTheme(); applyLocale();
const requested = new URL(window.location.href).searchParams.get("tool");
selectTool(["json", "base64", "url", "hash", "uuid", "password", "diff"].includes(requested) ? requested : "json", false);