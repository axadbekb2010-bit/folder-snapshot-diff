# folder-snapshot-diff

Compare directory metadata snapshots to identify additions, removals, modifications, and unique-content renames.

Review backup changes from exported metadata without reading or moving live files.

## Run

Requires Node.js 22 or newer. No dependencies, installation, account, or network access required.

```sh
node cli.mjs example.json
# Or pipe a JSON request to stdin:
node cli.mjs < example.json
node --test
```

## Input

before and after arrays of {path, size, sha256}; each path must be unique, size a nonnegative integer, and hash a SHA-256 hex string.

```json
{
  "before": [
    {
      "path": "a",
      "size": 0,
      "sha256": "0000000000000000000000000000000000000000000000000000000000000000"
    }
  ],
  "after": [
    {
      "path": "b",
      "size": 0,
      "sha256": "0000000000000000000000000000000000000000000000000000000000000000"
    }
  ]
}
```

## Output

```json
{
  "added": [],
  "removed": [],
  "modified": [],
  "renamed": [
    {
      "from": "a",
      "to": "b"
    }
  ]
}
```

Sorted added, removed, modified, and renamed lists. Rename detection requires a unique identical hash and size on both sides.

## Library

```js
import { run } from "./index.mjs";
const result = await run({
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
});
```

The CLI accepts a UTF-8 JSON file path as its only argument, or reads JSON from standard input. It writes JSON to stdout. Invalid input produces an error on stderr and exit code 1. It does not modify input files.

## Scope and limits

Snapshots are supplied by the caller. Identical content with multiple candidate paths is reported as adds/removals. Timestamps and permissions are not compared.

Version 0.1.0 is an initial implementation. Review results before using them in a production workflow.

## Development

Run `node --test` after changes. Tests cover examples, edge cases, invalid input, and the CLI protocol. Contributions should include a reproducible example and a regression test.

## License

MIT. See [LICENSE](LICENSE).
