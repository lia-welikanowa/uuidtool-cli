import test from "node:test";
import assert from "node:assert/strict";

import {
  generateUuid,
  inspectUuid,
  parseUuid,
  UuidFormatError,
  variantOf,
} from "../src/uuid.ts";

const SAMPLE = "550e8400-e29b-41d4-a716-446655440000";

test("parses canonical uuid and normalises case", () => {
  assert.equal(parseUuid(SAMPLE.toUpperCase()), SAMPLE);
});

test("strips urn prefix and braces", () => {
  assert.equal(parseUuid(`urn:uuid:{${SAMPLE}}`), SAMPLE);
});

test("rejects malformed input", () => {
  assert.throws(() => parseUuid("550e8400e29b41d4a716446655440000"), UuidFormatError);
  assert.throws(() => parseUuid("550e8400-e29b-41d4-a716-44665544000g"), UuidFormatError);
});

test("decodes version 4 fields", () => {
  const report = inspectUuid(SAMPLE);
  assert.equal(report.version, 4);
  assert.equal(report.variant, "rfc4122");
  assert.equal(report.randomBits, 122);
  assert.equal(report.timestampMs, null);
});

test("decodes version 1 timestamp, node and clock sequence", () => {
  const report = inspectUuid("f47ac10b-58cc-1372-a567-0e02b2c3d479");
  assert.equal(report.version, 1);
  assert.notEqual(report.timestampMs, null);
  assert.equal(report.node, "0e02b2c3d479");
  assert.equal(report.clockSequence, 0x2567);
});

test("decodes version 7 timestamp prefix", () => {
  const report = inspectUuid("018f2c9e-7a3b-7c4d-8e5f-0123456789ab");
  assert.equal(report.version, 7);
  assert.equal(report.timestampMs, parseInt("018f2c9e7a3b", 16));
  assert.equal(report.randomBits, 74);
});

test("maps variant bits", () => {
  assert.equal(variantOf("00000000000000000000000000000000"), "ncs");
  assert.equal(variantOf("0000000000000000c000000000000000"), "microsoft");
  assert.equal(variantOf("0000000000000000e000000000000000"), "future");
});

test("generates version 4 and 7 uuids", () => {
  const v4 = generateUuid(4);
  assert.match(v4, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  const v7 = generateUuid(7, 1700000000000);
  const report = inspectUuid(v7);
  assert.equal(report.version, 7);
  assert.equal(report.timestampMs, 1700000000000);
});
