import test from "node:test";
import assert from "node:assert/strict";

import { inspectUuid } from "../src/uuid.ts";

test("flags the nil uuid", () => {
  const report = inspectUuid("00000000-0000-0000-0000-000000000000");
  assert.equal(report.isNil, true);
  assert.equal(report.isMax, false);
  assert.equal(report.timestampMs, null);
  assert.equal(report.variant, "ncs");
});

test("flags the max uuid", () => {
  const report = inspectUuid("ffffffff-ffff-ffff-ffff-ffffffffffff");
  assert.equal(report.isMax, true);
  assert.equal(report.isNil, false);
  assert.equal(report.version, 15);
  assert.equal(report.variant, "future");
});

test("keeps rfc4122 variant for generated values", () => {
  const report = inspectUuid("f47ac10b-58cc-4372-a567-0e02b2c3d479");
  assert.equal(report.variant, "rfc4122");
  assert.equal(report.version, 4);
});
