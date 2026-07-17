import { randomBytes } from "node:crypto";

export class UuidFormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UuidFormatError";
  }
}

const CANONICAL =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const UUID_EPOCH_MS = 12219292800000n;

export interface UuidReport {
  canonical: string;
  hex: string;
  version: number;
  variant: string;
  timestampMs: number | null;
  timestampIso: string | null;
  node: string | null;
  clockSequence: number | null;
  randomBits: number | null;
  isNil: boolean;
  isMax: boolean;
}

export function parseUuid(input: string): string {
  const trimmed = input
    .trim()
    .replace(/^urn:uuid:/i, "")
    .replace(/^\{/, "")
    .replace(/\}$/, "");
  if (!CANONICAL.test(trimmed)) {
    throw new UuidFormatError(`not a canonical UUID: ${input}`);
  }
  return trimmed.toLowerCase();
}

export function variantOf(hex: string): string {
  const octet = parseInt(hex.slice(16, 18), 16);
  if ((octet & 0x80) === 0x00) return "ncs";
  if ((octet & 0xc0) === 0x80) return "rfc4122";
  if ((octet & 0xe0) === 0xc0) return "microsoft";
  return "future";
}

function v1Ticks(hex: string): bigint {
  const low = BigInt("0x" + hex.slice(0, 8));
  const mid = BigInt("0x" + hex.slice(8, 12));
  const high = BigInt("0x" + hex.slice(13, 16));
  return (high << 48n) | (mid << 32n) | low;
}

function v6Ticks(hex: string): bigint {
  const high = BigInt("0x" + hex.slice(0, 8));
  const mid = BigInt("0x" + hex.slice(8, 12));
  const low = BigInt("0x" + hex.slice(13, 16));
  return (high << 28n) | (mid << 12n) | low;
}

function ticksToUnixMs(ticks: bigint): number {
  return Number(ticks / 10000n - UUID_EPOCH_MS);
}

function isoOrNull(ms: number | null): string | null {
  if (ms === null) return null;
  const date = new Date(ms);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function inspectUuid(input: string): UuidReport {
  const canonical = parseUuid(input);
  const hex = canonical.replace(/-/g, "");
  const version = parseInt(hex[12], 16);
  let timestampMs: number | null = null;
  if (version === 1) timestampMs = ticksToUnixMs(v1Ticks(hex));
  if (version === 6) timestampMs = ticksToUnixMs(v6Ticks(hex));
  if (version === 7) timestampMs = Number(BigInt("0x" + hex.slice(0, 12)));
  const timed = version === 1 || version === 6;
  let randomBits: number | null = null;
  if (version === 4) randomBits = 122;
  if (version === 7) randomBits = 74;
  return {
    canonical,
    hex,
    version,
    variant: variantOf(hex),
    timestampMs,
    timestampIso: isoOrNull(timestampMs),
    node: timed ? hex.slice(20, 32) : null,
    clockSequence: timed ? parseInt(hex.slice(16, 20), 16) & 0x3fff : null,
    randomBits,
    isNil: hex === "0".repeat(32),
    isMax: hex === "f".repeat(32),
  };
}

export function generateUuid(version: 4 | 7, now: number = Date.now()): string {
  const bytes = randomBytes(16);
  if (version === 7) {
    let stamp = BigInt(now);
    for (let i = 5; i >= 0; i -= 1) {
      bytes[i] = Number(stamp & 0xffn);
      stamp >>= 8n;
    }
  }
  bytes[6] = (bytes[6] & 0x0f) | (version === 7 ? 0x70 : 0x40);
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join("-");
}
