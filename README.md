# shell-token-splitter-utils

Splits a shell command string into argument tokens following POSIX quoting and escape rules.

```js
import { split } from "shell-token-splitter-utils";

split("ls -la 'my dir'");
// => ["ls", "-la", "my dir"]

split('echo "a\\\"b"');
// => ["echo", 'a"b']

split("echo '' \"\"");
// => ["echo", "", ""]
```

## Why this exists

Shell command lines are not `String.prototype.split(" ")`. Quotes group words,
backslashes escape characters, and a backslash before a newline disappears
entirely. Getting this wrong shows up as arguments that contain stray quotes or
that silently lose their spaces. This library implements the POSIX rules for a
single command string and returns a plain array of argument strings.

The trade-off is deliberate: it is a pure tokeniser, not a shell. It does not
expand `$VAR`, command substitutions, globs, or process substitutions. If you
need those, the tokeniser is the wrong layer — run the command through an actual
shell instead.

## The awkward edge

An unterminated quote is not an error here. POSIX shells would keep reading from
the next line, but a library call has no more input, so the remainder of the
string is treated as literal text and returned as a token. That keeps the
function total and lets callers decide whether to reject the input themselves.

## API

### `split(input)`

- `input` — a string.
- Returns an array of strings.
- Throws `TypeError` if `input` is not a string.

Within single quotes, every character is literal. Within double quotes,
backslash escapes only `$`, `` ` ``, `"`, `\`, and newline; before any other
character the backslash is kept. Outside quotes, backslash escapes the next
character, and a backslash immediately before a newline is a line continuation
that produces nothing. Empty quoted strings produce empty tokens.

## Performance

The window keeps a bounded buffer, so `push` is constant time and memory does not
grow with the length of the stream. `peak` and `trough` are linear in the window
size, which is the trade that keeps `push` cheap.

