# SDK versions

The SDK is frozen since its version 1.0.0. Its version is not the one of the server.

| Version | Added |
| --- | --- |
| 1.1.0 | [Sound](/develop/audio): `audio` of the entry, `playsAudio` of a device, `FakeAudio` for tests. [`isPersonOnly`](/develop/devices#special-cases) of a capability |

| Import | Content |
| --- | --- |
| `@nexumplus/sdk` | `defineIntegration`, the types of devices, flows and entries, and the helpers |
| `@nexumplus/sdk/card` | Types of a custom card |
| `@nexumplus/sdk/testing` | Hardware in memory, for tests |
| `@nexumplus/sdk/pack` | What makes and reads an archive |

Everything these four export is stable, with its types and what the comments say. The files behind them are not, nor the text of errors: compare their
`code`.

## What a number means

| Number | Meaning | What to do |
| --- | --- | --- |
| Third | A repair | Nothing |
| Second | Something was added | Nothing. What you wrote keeps working, on this server and later ones |
| First | Something you must follow | Change your integration, and `apiVersion` in its manifest |

A server accepts only the `apiVersion` that it has. What is to disappear is first marked `@deprecated`, for at least one version of the server.

A new kind of capability, a new optional field or a new error code counts as an addition: always have a default case.

## Two copies

Your integration carries its own copy of the SDK, so its helpers always work. What the server gives (`entry`, `serial`, `bluetooth`…) is
from the server, which may be older. If you use a member added after 1.0, look whether it is there first.
