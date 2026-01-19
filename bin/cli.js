#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { verifySignature } from "../src/index.js";

const spec = [
  {
    "name": "payload",
    "type": "str",
    "help": "raw body, or - for stdin"
  },
  {
    "name": "secret",
    "type": "str"
  },
  {
    "name": "header",
    "type": "str"
  },
  {
    "name": "now",
    "type": "int"
  }
];

function usage() {
  console.error("Usage: webhook " + spec.map((s) => (s.default !== undefined ? `[${s.name}]` : `<${s.name}>`)).join(" "));
  for (const s of spec) if (s.help) console.error(`  ${s.name}: ${s.help}`);
}

function text(value) {
  if (value === null) return null;
  if (value === "-") return readFileSync(0, "utf8");
  if (value.startsWith("@")) return readFileSync(value.slice(1), "utf8");
  return value;
}

const argv = process.argv.slice(2);
if (argv.includes("-h") || argv.includes("--help")) {
  usage();
  process.exit(0);
}

const call = [];
let i = 0;
for (const s of spec) {
  const raw = argv[i++];
  if (raw === undefined) {
    if (s.default === undefined) {
      usage();
      process.exit(2);
    }
    call.push(s.default);
    continue;
  }
  if (s.type === "int") call.push(Number.parseInt(raw, 10));
  else if (s.type === "float") call.push(Number.parseFloat(raw));
  else if (s.type === "json") call.push(JSON.parse(raw));
  else if (s.type === "file") call.push(readFileSync(raw));
  else if (s.type === "image") {
    const img = readPpm(raw);
    call.push(img.width, img.height, img.rgba);
  } else call.push(text(raw));
}

console.log(JSON.stringify(verifySignature(...call), null, 2));
