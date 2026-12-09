# CGX language and wire format — Foundation 0.1

## 1. Binary: bits and exact octets
A bit is 0 or 1. An octet contains eight bits, most significant first, and represents 0–255. UTF-8 is a text interpretation of octets, not the storage format for arbitrary files. Hash original bytes as supplied; never infer text, normalize newlines, or reserialize an original when verifying a byte hash.

## 2. Ternary: numeric view
A trit is 0, 1 or 2. Read digits left to right, most significant first; value = sum of digit × 3^position (rightmost position 0). Binary 11111111 equals ternary 100110, or decimal 255. Numerical conversion intentionally strips ordinary padding. This is **unsigned** ternary and does not define a balanced evidence state.

## 3. Five-Trit: fixed words and typed values
One word is exactly five ASCII trits, representing 0–242. For instance, 17 is 00122. Raw octets are two words, quotient and remainder on division by 243; 255 is 00001 00110. A sequence of words is not self-describing without its schema. In particular, do not interpret a word as a geometric address, reserved marker or instruction solely from its value.

The typed body `cgx.ft5.object/1` starts with the word for version 1; exactly one value follows. Tags 0–7 are null, false, true, safe integer, finite non-integer, text, list and record respectively. Other tags are rejected. Lengths/counts use three big-endian base-243 words. Text is a byte count followed by UTF-8 octets in two words each. No Unicode normalization; invalid UTF-8 is rejected. Integers and non-integers carry their canonical ECMAScript Number text as the same length-prefixed text (without a second tag). Negative zero, NaN, infinity, and integers outside ±(2^53−1) are not supported. Do not use this profile for exact wide integers or arbitrary decimal precision; carry those as text under an explicit application schema. A list holds its count and values. A record holds its count then key-text/value pairs in strictly increasing UTF-16 code-unit order. Duplicate or unordered keys, unknown versions, trailing words and truncations are rejected. Limits: 524,288 words, 131,072 per length/count, nesting depth 48 with the root at zero. This matches the reference Apple typed-body profile; it does not define Apple semantics.

## 4. CGX Binary Door
The bounded inert profile of CGXDOOR1 uses:
- Octets 0–7: ASCII CGXDOOR1.
- 8–11, 12–15: unsigned, big-endian header and payload lengths.
- 16–47: raw SHA-256 digest of octets 0–15 followed by octets 48 to end.
- 48 onward: UTF-8 JSON metadata header (1–4,096 octets), then exact payload (0–2,097,152 octets). No other octets follow.

Metadata includes string `media_type` and Boolean `exec:false`. Generic files use `application/octet-stream`; typed objects use `application/vnd.cgx.five-trit` and an ASCII typed-body stream. Header order is not canonical; its exact transported bytes are integrity-protected. A door digest is **not** a signature, permission, or proof of provenance. An external fixture/file identity hash refers to the full door or the raw file explicitly, never interchangeably with the embedded digest or a Git object ID. Applications must separately check rights, signatures and identity where relevant.

JSON input to the CLI is convenience interop using ECMAScript JSON parsing (which collapses duplicate source keys and uses binary64 numbers). Preserve original JSON via the Binary Door when lexical fidelity matters. Pack and unpack never deserialize the body or follow paths or URLs embedded in it.
