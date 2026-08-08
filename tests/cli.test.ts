import test from "node:test";
import assert from "node:assert/strict";

import { parseArgs, run } from "../src/cli.ts";

const SAMPLE = "550e8400-e29b-41d4-a716-446655440000";

test("parses inspect and json flags", () => {
  const options = parseArgs(["--inspect", SAMPLE, "--json"]);
  assert.equal(options.inspect, SAMPLE);
  assert.equal(options.json, true);
});

test("narrows generate to supported versions", () => {
  assert.equal(parseArgs(["--generate", "7"]).generate, 7);
  assert.throws(() => parseArgs(["--generate", "5"]), /accepts 4 or 7/);
});

test("rejects unknown arguments", () => {
  assert.throws(() => parseArgs(["--nope"]), /unknown argument/);
});

test("run reports usage when called empty", () => {
  assert.equal(run([]), 1);
});

test("run rejects a malformed uuid", () => {
  assert.equal(run(["--inspect", "not-a-uuid"]), 2);
});

test("run inspects a valid uuid", () => {
  assert.equal(run(["--inspect", SAMPLE]), 0);
});
