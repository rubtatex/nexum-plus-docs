# Pack and publish

People install a community integration from a release of its own public repository on GitHub. The server compiles nothing, runs no script and downloads no
dependency.

## Build

Bundle everything into `dist/index.js`, the SDK and your other dependencies included: ES modules, for Node 26. Only the modules of Node itself (`node:…`) can be
imported. The archive cannot hold `node_modules`.

```sh
npx esbuild src/index.ts --bundle --platform=node --format=esm --target=node26 --outfile=dist/index.js
```

## Pack

```sh
npx nexumplus-pack . out
```

This comes with the SDK. It makes the archive, and refuses what the server would refuse. It takes only:

```
manifest.json
dist/index.js            the code, in one or several files
translations/fr.json     optional
cards/gauge.js           optional
README.md, LICENSE, NOTICE, THIRD-PARTY-NOTICES.md, CHANGELOG.md    optional
```

The archive holds 20 MiB at most, 60 MiB once unpacked, 20 MiB per file and 500 files. It holds no compiled code and no links.

## Release

Create a release on GitHub:

| | |
| --- | --- |
| Tag | `v1.4.0` or `1.4.0`: the `version` of the manifest |
| File | `nexum-<id>-1.4.0.tar.gz`, as the command named it. Only one archive of this kind |
| Text | Your notes. Shown as plain text to whoever installs it |

Servers take the release GitHub calls the **latest**. Drafts and pre-releases are never offered.

**Never replace the archive of a release.** Publish another version.

People can then install it with [*Add by address*](/guide/community#install-one), as `owner/name`.

## Update

- `parseEntry` of the new version must accept the data that the former one stored. If it throws, the update is given up and the former version
  stays.
- To change the shape of the data, read both shapes and write the new one with `saveData`.
- The code of the former version stays in memory until the server restarts. Everything it started must end with `signal`.

## The list

To appear in the store of every server, an integration must be in the list: the file `index.json` of the repository
[`rubtatex/nexum-plus-store`](https://github.com/rubtatex/nexum-plus-store). Open a pull request there to add yours.

```json
{
  "schemaVersion": 1,
  "integrations": [
    {
      "id": "acme",
      "repository": "someone/nexum-acme",
      "name": "Acme box",
      "description": "Two-channel boxes, over USB.",
      "digests": { "1.4.0": "sha256:<64 hexadecimal digits>" }
    }
  ]
}
```

| Field | Content |
| --- | --- |
| `id` | The one of the manifest. An archive with another one is refused |
| `repository` | `owner/name` |
| `name`, `description` | In English, 256 characters at most. `description` is optional |
| `digests` | Optional. SHA-256 of the archive of some versions: another archive is refused for them. A version that is not there is accepted without this check. `nexumplus-pack` prints it |

Versions are not in the list: each server asks the repositories of what it has installed.

Being in the list means accepted, not audited.

A server can use another list with [`NEXUM_STORE_INDEX`](/guide/settings).
