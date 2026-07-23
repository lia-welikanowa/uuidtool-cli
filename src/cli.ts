import { pathToFileURL } from "node:url";

import { generateUuid, inspectUuid, UuidFormatError } from "./uuid.ts";
import type { UuidReport } from "./uuid.ts";

const USAGE = [
  "usage: uuidtool [--inspect <uuid>] [--generate <4|7>] [--json]",
  "",
  "  --inspect <uuid>   decode version, variant and embedded fields",
  "  --generate <4|7>   emit a random UUID of the given version",
  "  --json             print the inspection report as JSON",
  "  --help             show this text",
].join("\n");

export interface CliOptions {
  inspect: string | null;
  generate: 4 | 7 | null;
  json: boolean;
  help: boolean;
}

function pad(label: string): string {
  return label.padEnd(14, " ");
}

export function formatReport(report: UuidReport): string {
  const lines: string[] = [
    `${pad("uuid")}${report.canonical}`,
    `${pad("version")}${report.version}`,
    `${pad("variant")}${report.variant}`,
  ];
  if (report.timestampMs === null) {
    lines.push(`${pad("timestamp")}not embedded`);
  } else {
    lines.push(`${pad("timestamp")}${report.timestampIso} (${report.timestampMs} ms)`);
  }
  if (report.node !== null) {
    lines.push(`${pad("node")}${report.node}`);
    lines.push(`${pad("clock-seq")}${report.clockSequence}`);
  }
  if (report.randomBits !== null) {
    lines.push(`${pad("random-bits")}${report.randomBits}`);
  }
  if (report.isNil) lines.push(`${pad("note")}nil UUID`);
  if (report.isMax) lines.push(`${pad("note")}max UUID`);
  return lines.join("\n");
}

export function formatJson(report: UuidReport): string {
  return JSON.stringify(report, null, 2);
}

export function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    inspect: null,
    generate: null,
    json: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (arg === "--json") {
      options.json = true;
    } else if (arg === "--inspect") {
      const value = argv[i + 1];
      if (value === undefined) {
        throw new UuidFormatError("--inspect needs a value");
      }
      options.inspect = value;
      i += 1;
    } else if (arg === "--generate") {
      const value = argv[i + 1];
      if (value !== "4" && value !== "7") {
        throw new UuidFormatError("--generate accepts 4 or 7");
      }
      options.generate = value === "4" ? 4 : 7;
      i += 1;
    } else {
      throw new UuidFormatError(`unknown argument: ${arg}`);
    }
  }
  return options;
}

export function run(argv: string[]): number {
  let options: CliOptions;
  try {
    options = parseArgs(argv);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`uuidtool: ${message}\n`);
    return 2;
  }
  if (options.help) {
    process.stdout.write(`${USAGE}\n`);
    return 0;
  }
  if (options.generate !== null) {
    process.stdout.write(`${generateUuid(options.generate)}\n`);
    return 0;
  }
  if (options.inspect !== null) {
    try {
      const report = inspectUuid(options.inspect);
      const text = options.json ? formatJson(report) : formatReport(report);
      process.stdout.write(`${text}\n`);
      return 0;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      process.stderr.write(`uuidtool: ${message}\n`);
      return 2;
    }
  }
  process.stdout.write(`${USAGE}\n`);
  return 1;
}

const entry = process.argv[1];
if (entry !== undefined && import.meta.url === pathToFileURL(entry).href) {
  process.exitCode = run(process.argv.slice(2));
}
