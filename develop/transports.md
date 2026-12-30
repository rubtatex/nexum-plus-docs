# Reaching the hardware

Never open hardware yourself. `serial` and `bluetooth` come with the context of the flow and of the entry, if the manifest declares them. The server closes what you leave open.

What they throw is a `TransportError` with a `code`, which the interface already says in every language:

`port_in_use`, `port_not_found`, `access_denied`, `adapter_unavailable`, `device_in_use`, `unreachable`, `not_supported`, `timeout`, `closed`, `failed`.

## Stay connected

```ts
void keepConnected({ signal, connect, onError });
```

`connect` opens the link and resolves once it works, with an object whose promise `closed` settles when it is lost. `keepConnected` then connects again. It
waits 1 second after a failure, then twice as long each time, up to a minute. `minDelayMs` and `maxDelayMs` change this.

If something fails after the link was opened, close it before you throw. Otherwise the port stays taken and the next attempt fails.

## Serial

| Function | Does |
| --- | --- |
| `serial.list()` | Lists the ports: `path`, `vendorId`, `productId`, `serialNumber`, `manufacturer`, `isFree` |
| `serial.open(port, settings)` | Opens one. `baudRate` is required; `dataBits`, `stopBits`, `parity`, `hardwareFlowControl` are optional |

A connection has `write`, `onData`, `setSignals`, `close` and `closed`.

The path of a port changes when the cable is plugged in elsewhere. Keep `toPortReference(port)` in the entry and give it to `open`: it finds the port again.
`toPortOptions(ports)` makes the options of a `choice` field, and `findPort(ports, path)` finds the chosen one.

**For lines of text**, use `SerialLines`:

```ts
const lines = new SerialLines(connection, { separator: '\r\n', timeoutMs: 500, onLine: (line) => {} });
await lines.ask('version'); // waits for the reply
await lines.send('beep');   // expects none
```

`onLine` gets what the device says by itself. Requests wait for each other.

**For a binary protocol**, find the messages in `onData` and give them to a `RequestQueue`, whose `ask` works the same way.

Many boards restart when their port is opened. Ask again for a few seconds before you give up.

## Bluetooth

| Function | Does |
| --- | --- |
| `bluetooth.scan(durationMs)` | Lists **everything** around: `id`, `name`, `services`, `manufacturer`, `rssi`, `isConnectable` |
| `bluetooth.connect(id, { timeoutMs })` | Waits until the device is seen, 15 seconds at most unless you say otherwise, then connects |

A connection has `characteristics`, `read`, `write`, `subscribe`, `close` and `closed`. UUIDs may be written in any form.

`write` asks for a response when the characteristic allows it. This is the only way to know that the device received it.

To propose only your devices in a flow, prefer `discover(durationMs)` of the context, which uses your manifest.

## Network

Use what Node has: `fetch`, `WebSocket`, `node:net`. Give them the `signal` of the entry.

## Compiled libraries

Do not use a library that has to be compiled. The server refuses `.node`, `.so` and `.dll` files in an archive.
