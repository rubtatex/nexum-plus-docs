# Configuration flow

A flow leads from nothing, or from something discovered, to an **entry**: the configuration the server keeps. `createFlow` returns an object with
two functions.

```ts
interface ConfigFlow {
  start(): FlowResult | Promise<FlowResult>;
  submit(step: string, values: FormValues): FlowResult | Promise<FlowResult>;
}
```

The [example](/develop/#code) has a complete one.

## Results

| `type` | Meaning | Fields |
| --- | --- | --- |
| `form` | A question | `step`, `title`, `description?`, `fields`, `errors?` |
| `create` | Done | `title`, `data`, `uniqueId?`, `discovered?` |
| `abort` | Impossible | `reason`, `message` |

`fields` may be empty: *"Press the button on the device, then continue"*.

To refuse an answer, return the same step with `errors`: a `code`, a `message`, and the `field` it is about.

- `data` is JSON that only your integration reads. The API never returns it, so it may hold a secret.
- `uniqueId` refuses the same device twice. Use a serial number or an address, never a path.

## Fields

All have `key`, `label`, `description?` and `required?` (true unless you say otherwise).

| `type` | Also |
| --- | --- |
| `text` | `default`, `minLength`, `maxLength`, `pattern` |
| `password` | `maxLength`. Never sent back to a browser |
| `number` | `default`, `min`, `max`, `step`, `unit` |
| `boolean` | `default` |
| `choice` | `default`, `options` |

The server checks the values against the fields before you get them.

## Context

| Member | Content |
| --- | --- |
| `serial`, `bluetooth` | The [hardware](/develop/transports), if the manifest declares it |
| `discovered` | What the flow started from, when it started from something discovered |
| `entries` | Existing entries of the integration: `title`, `uniqueId` |
| `discover(durationMs)` | Looks around, and returns what the integration claims and is not configured yet |
| `log`, `signal` | A log, and a signal that is aborted when the flow ends |

## Rules

- **Check what answers before you create the entry.** The server never writes to a port that nobody chose.
- A step has 60 seconds. A flow without an answer ends after 15 minutes.
- A `TransportError` that a step lets through shows the same form again with that error, already translated. You do not have to catch it.
- What the flow opened is closed before the entry starts.

## Reading the entry back

`parseEntry` receives the stored data each time the entry starts. An older version of your integration may have written it: check it, accept
former shapes, and throw when it cannot be used. `saveData` in `setup` writes the new shape.
