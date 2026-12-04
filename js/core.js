/**
 * Pure transformations for DevKit UZ.
 * All transforms run client-side; no user content is sent over a network.
 */
export function formatJSON(input) {
  return JSON.stringify(JSON.parse(input), null, 2);
}
export function minifyJSON(input) {
  return JSON.stringify(JSON.parse(input));
}
export function validateJSON(input) {
  try { JSON.parse(input); return { valid: true, message: "Valid JSON" }; }
  catch (error) { return { valid: false, message: error.message }; }
}
export function encodeBase64(input) {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return btoa(binary);
}
export function decodeBase64(input) {
  const normalized = input.replace(/\s/g, "");
  if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(normalized)) {
    throw new Error("Invalid Base64 input");
  }
  const binary = atob(normalized);
  const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}
export function encodeURL(input) { return encodeURIComponent(input); }
export function decodeURL(input) { return decodeURIComponent(input); }
export async function sha256(input, webCrypto = globalThis.crypto) {
  if (!webCrypto || !webCrypto.subtle) throw new Error("Secure context (HTTPS) required");
  const digest = await webCrypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
}
export function generateUUIDs(count = 1, webCrypto = globalThis.crypto) {
  if (!Number.isInteger(count) || count < 1 || count > 25) throw new RangeError("Count must be between 1 and 25");
  if (!webCrypto || !webCrypto.randomUUID) throw new Error("Secure context (HTTPS) required");
  return Array.from({ length: count }, () => webCrypto.randomUUID());
}
const POOLS = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{}?"
};
function secureIndex(max, webCrypto) {
  // Rejection sampling prevents modulo bias.
  const limit = Math.floor(4294967296 / max) * max;
  const array = new Uint32Array(1);
  do { webCrypto.getRandomValues(array); } while (array[0] >= limit);
  return array[0] % max;
}
export function generatePassword(length = 20, options = { upper: true, lower: true, digits: true, symbols: true }, webCrypto = globalThis.crypto) {
  if (!Number.isInteger(length) || length < 8 || length > 64) throw new RangeError("Length must be 8–64");
  if (!webCrypto || !webCrypto.getRandomValues) throw new Error("Secure context (HTTPS) required");
  const selected = Object.keys(POOLS).filter(key => options[key]);
  if (selected.length === 0) throw new Error("Select at least one character type");
  let chars = selected.map(key => POOLS[key][secureIndex(POOLS[key].length, webCrypto)]);
  const all = selected.map(key => POOLS[key]).join("");
  while (chars.length < length) chars.push(all[secureIndex(all.length, webCrypto)]);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureIndex(i + 1, webCrypto);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}
export function diffLines(left, right, maxLines = 150) {
  const a = left === "" ? [] : left.split(/\r?\n/);
  const b = right === "" ? [] : right.split(/\r?\n/);
  if (a.length > maxLines || b.length > maxLines) throw new RangeError("Maximum " + maxLines + " lines per input");
  const dp = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const result = [];
  let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      result.push({ type: "same", text: a[i++] }); j++;
    } else if (j < b.length && (i === a.length || dp[i][j + 1] >= dp[i + 1][j])) {
      result.push({ type: "add", text: b[j++] });
    } else {
      result.push({ type: "remove", text: a[i++] });
    }
  }
  return result;
}