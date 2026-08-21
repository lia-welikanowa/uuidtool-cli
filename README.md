# uuidtool-cli

A small TypeScript CLI for looking at UUIDs. Generating one is easy in any language; this tool answers the other question: what is actually inside the string you were handed?

It parses the canonical form, reports the version nibble and the variant bits, and pulls out the fields that the layout defines.

## What it reports

- version 1 and 6: 60-bit timestamp, node, clock sequence
- version 7: 48-bit Unix millisecond timestamp
- version 4: random bit count (122)
- variant from the top bits of octet 8: ncs, rfc4122, microsoft, future
- nil and max UUIDs get a note instead of a timestamp reading

## Usage

```
node --experimental-strip-types src/cli.ts --inspect 550e8400-e29b-41d4-a716-446655440000
```

```
uuid          550e8400-e29b-41d4-a716-446655440000
version       4
variant       rfc4122
timestamp     not embedded
random-bits   122
```

Generating is available too:

```
node --experimental-strip-types src/cli.ts --generate 7
```

Add `--json` to either inspection or help output for a machine-readable report.

## Caveats

- only the canonical 8-4-4-4-12 form is accepted, plus an optional `urn:uuid:` prefix and braces
- version 2 (DCE security) is decoded as a version number but its domain field is not interpreted
- timestamps are printed as UTC ISO strings; no local timezone handling
- `--generate` produces version 4 or 7 only

## Tests

```
node --experimental-strip-types --test tests/
```
