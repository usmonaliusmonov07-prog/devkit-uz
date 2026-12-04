import test from "node:test";
import assert from "node:assert/strict";
import {
  formatJSON, minifyJSON, validateJSON,
  encodeBase64, decodeBase64, encodeURL, decodeURL,
  sha256, generateUUIDs, generatePassword, diffLines
} from "../js/core.js";
import { webcrypto } from "node:crypto";

test("formatJSON pretty prints valid input", () => {
  assert.equal(formatJSON('{"a":1}'), '{\n  "a": 1\n}');
});
test("minifyJSON removes extra spaces", () => {
  assert.equal(minifyJSON('{ "a": [1, 2] }'), '{"a":[1,2]}');
});
test("JSON valid / invalid reports", () => {
  assert.equal(validateJSON('{"a":true}').valid, true);
  assert.equal(validateJSON("{oops").valid, false);
});
test("formatJSON rejects malformed input", () => {
  assert.throws(() => formatJSON("not json"), SyntaxError);
});
test("Base64 round-trip handles Uzbek and emoji", () => {
  const str = "Oʻzbekiston 🇺🇿 | Salom 🌍";
  assert.equal(decodeBase64(encodeBase64(str)), str);
});
test("Base64 encodes ASCII to standard representation", () => {
  assert.equal(encodeBase64("hello"), "aGVsbG8=");
});
test("Base64 refuses invalid chars and invalid UTF-8", () => {
  assert.throws(() => decodeBase64("!!!"));
  assert.throws(() => decodeBase64("/w=="));
});
test("URL round-trip preserves special chars and spaces", () => {
  const str = "hello world?til=o'zbek&emoji=😀";
  assert.equal(decodeURL(encodeURL(str)), str);
});
test("URL decoder fails on malformed percent encoding", () => {
  assert.throws(() => decodeURL("%ZZ"), URIError);
});
test("SHA-256 matches known test vector", async () => {
  assert.equal(await sha256("abc", webcrypto), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});
test("UUID generator returns unique v4 UUIDs", () => {
  const ids = generateUUIDs(20, webcrypto);
  assert.equal(new Set(ids).size, 20);
  assert.ok(ids.every(id => /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id)));
});
test("UUID generator validates count", () => {
  assert.throws(() => generateUUIDs(0, webcrypto), RangeError);
  assert.throws(() => generateUUIDs(26, webcrypto), RangeError);
  assert.throws(() => generateUUIDs(1.5, webcrypto), RangeError);
});
test("password generated from all categories", () => {
  const pw = generatePassword(48, { upper:true, lower:true, digits:true, symbols:true }, webcrypto);
  assert.equal(pw.length, 48);
  assert.match(pw, /[A-Z]/);
  assert.match(pw, /[a-z]/);
  assert.match(pw, /[0-9]/);
  assert.match(pw, /[!@#$%^&*()\-_=+\[\]{}?]/);
});
test("password single category and constraints", () => {
  const pw = generatePassword(16, { upper:false, lower:false, digits:true, symbols:false }, webcrypto);
  assert.match(pw, /^[0-9]{16}$/);
  assert.throws(() => generatePassword(7, {digits:true}, webcrypto), RangeError);
  assert.throws(() => generatePassword(20, {}, webcrypto));
});
test("diffLines emits additions and removals", () => {
  assert.deepEqual(diffLines("a\nb", "a\nc"), [
    {type:"same", text:"a"}, {type:"add", text:"c"}, {type:"remove", text:"b"}
  ]);
});
test("diffLines handles identical and empty", () => {
  assert.deepEqual(diffLines("a", "a"), [{type:"same",text:"a"}]);
  assert.deepEqual(diffLines("", ""), []);
});
test("diffLines enforces input limits", () => {
  assert.throws(() => diffLines(Array(151).fill("x").join("\n"), "x"), RangeError);
});