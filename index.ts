// Vendor tree checks for media types (typescript, single file, no dependencies)
import { readFileSync } from "node:fs";

export interface Finding {
  unit: number;
  line: number;
  message: string;
}

const TOKEN = /^[A-Za-z0-9!#$&^_.+-]+$/;
const TOP_LEVEL = new Set([
  "application", "audio", "example", "font", "haptics", "image", "message", "model", "multipart", "text", "video",
]);

function scan(text: string): Finding[] {
  const out: Finding[] = [];
  let unit = 0;
  text.split(/\r?\n/).forEach((raw, i) => {
    const trimmed = raw.trim();
    if (trimmed === "" || trimmed.startsWith("#")) {
      return;
    }
    unit++;
    const line = i + 1;
    const head = (trimmed.split(";")[0] ?? "").trim();
    const pieces = head.split("/");
    const type = pieces[0] ?? "";
    const subtype = pieces[1] ?? "";
    if (pieces.length !== 2 || !TOKEN.test(type) || !TOKEN.test(subtype)) {
      out.push({ unit, line, message: `"${head}" is not a type/subtype pair` });
      return;
    }
    if (head !== head.toLowerCase()) {
      out.push({ unit, line, message: "media types are case-insensitive, write them in lowercase" });
    }
    const t = type.toLowerCase();
    const s = subtype.toLowerCase();
    if (!TOP_LEVEL.has(t)) {
      out.push({ unit, line, message: `unknown top-level type ${t}` });
    }
    if (s.startsWith("x-")) {
      out.push({ unit, line, message: "x- prefix is deprecated, register a vnd. subtype instead" });
    } else if (s.startsWith("x.")) {
      out.push({ unit, line, message: "x. is the unregistered tree" });
    } else if (s.startsWith("prs.")) {
      out.push({ unit, line, message: "prs. is the personal tree" });
    } else if (s.startsWith("vnd.")) {
      const producer = (s.slice(4).split("+")[0] ?? "").split(".")[0] ?? "";
      if (producer === "") {
        out.push({ unit, line, message: "vnd. tree needs a producer name after the dot" });
      }
    } else if (s.includes(".vnd.")) {
      out.push({ unit, line, message: "vnd. appears inside the subtype, it only means something at the start" });
    }
  });
  return out;
}

export function check(text: string): Finding[] {
  return scan(text).sort((a, b) => {
    if (a.line !== b.line) {
      return a.line - b.line;
    }
    return a.message < b.message ? -1 : a.message > b.message ? 1 : 0;
  });
}

const NAME = "sazil";

function render(f: Finding, file: string): string {
  return `${file}:${f.line}: type ${f.unit}: ${f.message}`;
}

export function run(args: string[]): number {
  const file = args[0];
  if (args.length !== 1 || file === undefined || file.startsWith("--")) {
    console.error("usage: sazil FILE");
    return 2;
  }
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch {
    console.error(`${NAME}: cannot read ${file}`);
    return 2;
  }
  const findings = check(text);
  if (findings.length === 0) {
    console.log(`${NAME}: ok`);
    return 0;
  }
  for (const f of findings) {
    console.log(render(f, file));
  }
  return 1;
}
