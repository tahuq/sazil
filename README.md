# sazil

sazil validates media types for vendor tree and reports problems in a stable, sortable format.

Vendor tree checks for media types (typescript, single file, no dependencies)

## Documentation

- [Usage](./USAGE.md)
- [Design](./DESIGN.md)
- [Releases](https://github.com/tahuq/sazil/releases)
- [Wiki](https://github.com/tahuq/sazil/wiki)

## Setup

```sh
npm install github:tahuq/sazil
```

Zero dependencies; requires Node 20 or newer.

## Quick start

```sh
npx sazil sample.mime
```

From code:

```ts
import { run } from "./index";

process.exitCode = run(["--stop", "sample.mime"]);
```

Returns 0 if nothing was found, 1 if any check failed, 2 if the input could not be read.

## Command-line options

| Option | Effect |
|---|---|
| `--apply` | write fixes to a new file |
| `--first N` | check only the first N types |
| `--from-stdin` | take input on standard input |
| `--no-output` | only the exit status matters |
| `--stop` | halt after the first failing check |

## The problem

Multipart boundaries must not appear inside any part body. That alone justifies a check. Add the fact that parameters like charset are part of the media type and change its meaning.

## Checks

- Application/octet-stream is the safe default for unknown binary data.
- Type and subtype are case-insensitive, parameter values may not be.
- Browsers sniff content and may ignore a declared type unless nosniff is set.
- File extensions map to types differently across operating systems.

## Common questions

**Large inputs?**
It reads types incrementally, so memory use stays low.

**Why not a full framework?**
This is meant to be dropped into a script without adding a dependency tree.

**Same input, same output?**
Yes, byte for byte.


## Reporting issues

Pull requests should add a test that fails before the fix.

## Reference

Multipart boundaries must not appear inside any part body. Parameters like charset are part of the media type and change its meaning. Application/octet-stream is the safe default for unknown binary data. Type and subtype are case-insensitive, parameter values may not be. Browsers sniff content and may ignore a declared type unless nosniff is set. File extensions map to types differently across operating systems.

## Example run

```
[WARN] sazil type=1 multipart boundaries must not appear inside any part body
[WARN] sazil type=2 parameters like charset are part of the media type and chang
[OK] sazil type=3 application/octet-stream is the safe default for unknown bin
[OK] sazil type=4 type and subtype are case-insensitive, parameter values may 
[OK] sazil type=5 browsers sniff content and may ignore a declared type unless
```

## How it is tested

Tests run every check against small inputs and compare the result with a golden file. Regressions get a new golden file.

## Principles

Unclear input is flagged rather than interpreted. Results on stdout, errors on stderr. Everything is a command-line option.

## Releases

- 0.1.0 published as a GitHub release.
