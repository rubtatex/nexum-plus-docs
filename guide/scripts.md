# Scripts reference

A script is JavaScript that runs apart from the server. It can use the language and the functions below, and nothing else: no files, no network, no
modules.

```yaml
uses:
  drives: [virtual_box.channel_a]
  capabilities: [virtual_box.light]
  attributes: [virtual_box.battery]
script: |
  const target = random(10, 30, 5);
  await wait(random('5s', '20s'), { note: 'Get ready' });
  const { applied } = await set('virtual_box.channel_a', target, { over: '30s' });
  log(`got ${applied}`);
  while (await attribute('virtual_box.battery') > 20) {
    const points = [{ at: '0s', value: 5 }, { at: '2s', value: applied }];
    await play('virtual_box.channel_a', { points, loop: true }, { for: '20s' });
    const isOff = await waitUntil({ capability: 'virtual_box.light', is: false }, { atMost: '10s' });
    if (isOff) break;
  }
  finish('safe');
```

`triggers`, `conditions`, `when_running` and `allow_critical_unattended` work as in [rules](/guide/rules#structure).

## Declare what it uses

`uses` is required. A script can touch nothing else.

| Key | Content |
| --- | --- |
| `drives` | Controls it may move, and read |
| `capabilities` | Controls it only reads |
| `attributes` | Values it reads |

## Functions

All of them return a promise except `random`: write `await` before them.

| Function | Does |
| --- | --- |
| `set(target, value, { over, note, optional })` | Gives a value. Returns `{ applied }`: what was used after limits, or null if someone [took the control back](/guide/automations#take-a-control-back) |
| `act(target, { for, note, optional })` | Triggers an action |
| `play(target, pattern, { for, note, optional })` | Plays a [pattern](/guide/rules#patterns): `{ points, lasts, loop, interpolation }` |
| `endPattern(target, { note, optional })` | Ends a pattern |
| `wait(duration, { note })` | Waits |
| `waitUntil(condition, { atMost, note })` | Waits for a [condition](/guide/rules#conditions). Returns whether it was met |
| `capability(target)`, `attribute(target)` | The present value, or null when nobody knows it |
| `isAvailable(device)` | Whether a device is reachable |
| `random(min, max, step)` | A number at random, by steps of 1 unless you say otherwise. From two durations, a duration |
| `announce(text)` | Shows what comes next. `null` clears it |
| `log(text)` | Adds a line to the log of the automation |
| `finish('safe')`, `finish('as_is')` | Ends the script |

A duration is a text such as `'1m30s'`, or a number of milliseconds.

`Math.random` does not work. Use `random`: the value it draws is shown on the page of the automation.

## Errors

A function that fails throws an error with a `code`. If you do not catch it, the script ends as *Failed* and what it had set returns to
safe values. The codes are those of a command, such as `device_unavailable` or `general_stop_active`, and:

| Code | Meaning |
| --- | --- |
| `not_declared` | The target is not in `uses` |
| `invalid_call` | A parameter is wrong |

## Limits

- 4 scripts at once.
- 32 MB of memory for each.
- A script that loops without waiting is ended after about 8 seconds.
- 16 calls under way at the same time.

::: warning Someone else's script
A script is isolated from the server, but this isolation is not made to resist determined malicious code. Read a script before you use it.
:::
