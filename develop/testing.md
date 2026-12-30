# Tests

`@nexumplus/sdk/testing` replaces the hardware with objects in memory. Any test runner works. This one uses the runner of Node, for the
[example](/develop/):

```ts [test/flow.test.ts]
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { FlowContext } from '@nexumplus/sdk';
import { answerLines, FakeBluetooth, FakeSerial } from '@nexumplus/sdk/testing';
import integration from '../src/index.ts';

const log = { debug() {}, info() {}, warn() {}, error() {} };

function contextOf(serial: FakeSerial): FlowContext {
  return {
    serial,
    bluetooth: new FakeBluetooth(),
    discovered: undefined,
    entries: [],
    log,
    signal: new AbortController().signal,
    discover: async () => [],
  };
}

test('creates an entry for an Acme box', async () => {
  const serial = new FakeSerial();
  serial.plug({ path: '/dev/ttyUSB0' }, answerLines((line) => (line === 'version' ? 'acme 1.2' : 'ok')));
  const flow = integration.createFlow(contextOf(serial));

  assert.equal((await flow.start()).type, 'form');
  const result = await flow.submit('port', { port: '/dev/ttyUSB0' });
  assert.deepEqual(result, { type: 'create', title: 'Acme box', data: { port: { path: '/dev/ttyUSB0' } } });
});

test('refuses something else', async () => {
  const serial = new FakeSerial();
  serial.plug({ path: '/dev/ttyUSB0' }, answerLines(() => 'hello'));
  const flow = integration.createFlow(contextOf(serial));

  const result = await flow.submit('port', { port: '/dev/ttyUSB0' });
  assert.equal(result.type === 'form' && result.errors?.[0]?.code, 'not_acme');
});
```

## Serial

| `FakeSerial` | |
| --- | --- |
| `plug(info, peer)` | Adds a port. `peer` receives what is written |
| `unplug(path)` | Pulls the cable |

`answerLines(answer)` makes a peer that speaks in lines. Return `undefined` to stay silent.

A port has `written` (every write), `send` (the device says something), `peer`, and `writeError` to make writes fail.

## Bluetooth

| `FakeBluetooth` | |
| --- | --- |
| `add(options)` | Puts a device in range, with its characteristics |
| `turnOff()` | Turns the adapter off |

A peripheral has `writes`, `onWrite`, `values`, `notify`, `lose` for a lost link, `isInRange` and `connectError`.

## What is worth a test

- A device that does not answer, and one that is not the right one
- A link lost while something runs
- **The stop, with the exact bytes it sends**
- The translations, with `textsOf`

The guide in the repository of Nexum+ also uses `@nexumplus/core/testing`, which starts a real server around the integration. It is not in the SDK: only integrations that live in that
repository can use it.

::: warning
A fake does what the documentation of the device says. Only the device tells whether it is true. Until you tried your integration on a real one, say
so in its description.
:::
