"use strict";

/**
 * Split a shell command string into argument tokens following POSIX quoting
 * and escape rules.
 *
 * The parser recognises:
 *   - single quotes: everything until the next single quote is literal
 *   - double quotes: backslash escapes are honoured only before $, `, ", \,
 *     and newline; other backslashes are literal
 *   - backslash outside quotes: escapes the next character (including newline,
 *     which is removed, i.e. line continuation)
 *   - unquoted whitespace separates tokens
 *
 * The result is an array of strings. Empty quoted strings ('' or "") produce
 * empty tokens, which is the POSIX behaviour and a common source of confusion.
 *
 * @param {string} input
 * @returns {string[]}
 */
export function split(input) {
  if (typeof input !== "string") {
    throw new TypeError("input must be a string");
  }

  const tokens = [];
  let current = "";
  let hasToken = false; // distinguishes "" from no token at all
  let i = 0;
  const n = input.length;

  while (i < n) {
    const ch = input[i];

    if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r") {
      if (hasToken) {
        tokens.push(current);
        current = "";
        hasToken = false;
      }
      i++;
      continue;
    }

    if (ch === "'") {
      hasToken = true;
      i++;
      const end = input.indexOf("'", i);
      if (end === -1) {
        // POSIX shells would keep reading; we treat an unterminated quote as
        // literal text so callers get a best-effort token rather than an
        // exception they cannot recover from.
        current += input.slice(i);
        i = n;
      } else {
        current += input.slice(i, end);
        i = end + 1;
      }
      continue;
    }

    if (ch === '"') {
      hasToken = true;
      i++;
      while (i < n) {
        const c = input[i];
        if (c === '"') {
          i++;
          break;
        }
        if (c === "\\") {
          const next = input[i + 1];
          if (next === "$" || next === "`" || next === '"' || next === "\\") {
            current += next;
            i += 2;
            continue;
          }
          if (next === "\n") {
            i += 2;
            continue;
          }
          // Backslash before any other character stays literal inside double
          // quotes, matching POSIX shell behaviour.
          current += "\\";
          i++;
          continue;
        }
        current += c;
        i++;
      }
      continue;
    }

    if (ch === "\\") {
      const next = input[i + 1];
      if (next === undefined) {
        // Trailing backslash: keep it literal so the token is not silently lost.
        current += "\\";
        hasToken = true;
        i++;
        continue;
      }
      if (next === "\n") {
        // Line continuation: the backslash-newline pair disappears entirely.
        i += 2;
        continue;
      }
      current += next;
      hasToken = true;
      i += 2;
      continue;
    }

    current += ch;
    hasToken = true;
    i++;
  }

  if (hasToken) {
    tokens.push(current);
  }

  return tokens;
}
