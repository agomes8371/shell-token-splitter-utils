"use strict";

import test from "node:test";
import assert from "node:assert/strict";
import { split } from "../src/index.js";

test("splits simple whitespace-separated arguments", () => {
  assert.deepEqual(split("ls -la /tmp"), ["ls", "-la", "/tmp"]);
});

test("collapses runs of whitespace", () => {
  assert.deepEqual(split("  a\t\tb \n c  "), ["a", "b", "c"]);
});

test("returns an empty array for empty or whitespace-only input", () => {
  assert.deepEqual(split(""), []);
  assert.deepEqual(split("   \t\n"), []);
});

test("single quotes preserve spaces and special characters literally", () => {
  assert.deepEqual(split("echo 'hello world'"), ["echo", "hello world"]);
  assert.deepEqual(split("echo 'a\\b'"), ["echo", "a\\b"]);
  assert.deepEqual(split("echo '$HOME'"), ["echo", "$HOME"]);
});

test("double quotes preserve spaces but honour escapes for $, `, \" and \\", () => {
  assert.deepEqual(split('echo "hello world"'), ["echo", "hello world"]);
  assert.deepEqual(split('echo "a\\\"b"'), ["echo", 'a"b']);
  assert.deepEqual(split('echo "a\\\\b"'), ["echo", "a\\b"]);
  assert.deepEqual(split('echo "$HOME"'), ["echo", "$HOME"]);
});

test("double quotes keep backslash before other characters literal", () => {
  assert.deepEqual(split('echo "a\\nb"'), ["echo", "a\\nb"]);
  assert.deepEqual(split('echo "a\\tb"'), ["echo", "a\\tb"]);
});

test("backslash outside quotes escapes the next character", () => {
  assert.deepEqual(split("echo a\\ b"), ["echo", "a b"]);
  assert.deepEqual(split("echo \\$HOME"), ["echo", "$HOME"]);
  assert.deepEqual(split("echo \\'"), ["echo", "'"]);
});

test("backslash-newline is a line continuation", () => {
  assert.deepEqual(split("echo a\\\nb"), ["echo", "ab"]);
});

test("empty quoted strings produce empty tokens", () => {
  assert.deepEqual(split("echo ''"), ["echo", ""]);
  assert.deepEqual(split('echo ""'), ["echo", ""]);
  assert.deepEqual(split("echo '' \"\""), ["echo", "", ""]);
});

test("quotes can be concatenated with unquoted text", () => {
  assert.deepEqual(split("echo ab'cd'ef"), ["echo", "abcdef"]);
  assert.deepEqual(split('echo ab"cd"ef'), ["echo", "abcdef"]);
  assert.deepEqual(split("echo a'b c'd"), ["echo", "ab cd"]);
});

test("unterminated single quote keeps the rest of the input literally", () => {
  assert.deepEqual(split("echo 'unterminated"), ["echo", "unterminated"]);
});

test("unterminated double quote keeps the rest of the input literally", () => {
  assert.deepEqual(split('echo "unterminated'), ["echo", "unterminated"]);
});

test("trailing backslash is kept literal", () => {
  assert.deepEqual(split("echo a\\"), ["echo", "a\\"]);
});

test("single quote inside double quotes is literal", () => {
  assert.deepEqual(split('echo "it\'s"'), ["echo", "it's"]);
});

test("double quote inside single quotes is literal", () => {
  assert.deepEqual(split("echo 'say \"hi\"'"), ["echo", 'say "hi"']);
});

test("throws a TypeError for non-string input", () => {
  assert.throws(() => split(null), TypeError);
  assert.throws(() => split(42), TypeError);
});
