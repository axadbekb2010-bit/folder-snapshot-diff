import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { run } from "./index.mjs";
test("behavior 1", async () =>
  assert.deepEqual(
    await run({
      before: [
        {
          path: "a",
          size: 0,
          sha256:
            "0000000000000000000000000000000000000000000000000000000000000000",
        },
      ],
      after: [
        {
          path: "b",
          size: 0,
          sha256:
            "0000000000000000000000000000000000000000000000000000000000000000",
        },
      ],
    }),
    { added: [], removed: [], modified: [], renamed: [{ from: "a", to: "b" }] },
  ));
test("behavior 2", async () =>
  assert.deepEqual(await run({ before: [], after: [] }), {
    added: [],
    removed: [],
    modified: [],
    renamed: [],
  }));
test("behavior 3", async () =>
  assert.deepEqual(
    await run({
      before: [
        {
          path: "a",
          size: 0,
          sha256:
            "0000000000000000000000000000000000000000000000000000000000000000",
        },
      ],
      after: [
        {
          path: "a",
          size: 1,
          sha256:
            "1111111111111111111111111111111111111111111111111111111111111111",
        },
      ],
    }),
    { added: [], removed: [], modified: ["a"], renamed: [] },
  ));
test("invalid input 1", async () =>
  assert.rejects(async () =>
    run({ before: [{ path: "a", size: -1, sha256: "x" }], after: [] }),
  ));
test("CLI uses stdin and returns JSON", () => {
  const r = spawnSync(process.execPath, ["cli.mjs"], {
    input:
      '{"before":[{"path":"a","size":0,"sha256":"0000000000000000000000000000000000000000000000000000000000000000"}],"after":[{"path":"b","size":0,"sha256":"0000000000000000000000000000000000000000000000000000000000000000"}]}',
    encoding: "utf8",
  });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), {
    added: [],
    removed: [],
    modified: [],
    renamed: [{ from: "a", to: "b" }],
  });
});
test("CLI rejects malformed JSON", () => {
  const r = spawnSync(process.execPath, ["cli.mjs"], {
    input: "{",
    encoding: "utf8",
  });
  assert.equal(r.status, 1);
  assert.ok(r.stderr.length > 0);
});

test("library preserves the caller input", async () => {
  const input = JSON.parse(
    '{"before":[{"path":"a","size":0,"sha256":"0000000000000000000000000000000000000000000000000000000000000000"}],"after":[{"path":"b","size":0,"sha256":"0000000000000000000000000000000000000000000000000000000000000000"}]}',
  );
  const copy = structuredClone(input);
  await run(input);
  assert.deepEqual(input, copy);
});
test("CLI accepts a JSON file path", () => {
  const r = spawnSync(process.execPath, ["cli.mjs", "example.json"], {
    encoding: "utf8",
  });
  assert.equal(r.status, 0, r.stderr);
  assert.doesNotThrow(() => JSON.parse(r.stdout));
});
test("CLI reports unreadable input files", () => {
  const r = spawnSync(
    process.execPath,
    ["cli.mjs", "__missing_input_file__.json"],
    { encoding: "utf8" },
  );
  assert.equal(r.status, 1);
  assert.equal(r.stdout, "");
  assert.ok(r.stderr.length > 0);
});

test("ambiguous duplicate content is not called a rename", () => {
  const h = "a".repeat(64);
  assert.deepEqual(
    run({
      before: [
        { path: "a", size: 1, sha256: h },
        { path: "b", size: 1, sha256: h },
      ],
      after: [{ path: "c", size: 1, sha256: h }],
    }),
    { added: ["c"], removed: ["a", "b"], modified: [], renamed: [] },
  );
});
