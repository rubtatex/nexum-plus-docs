# Realtime

The WebSocket `/api/v1/ws` gives live values, and sends commands faster than HTTP: prefer it for a slider.

## Connect

Within 5 seconds, send your [access token](/guide/accounts#access-tokens):

```js
const socket = new WebSocket('ws://192.168.1.20/api/v1/ws');
socket.onopen = () => {
  socket.send(JSON.stringify({ id: 1, type: 'auth', token: process.env.TOKEN }));
};
socket.onmessage = ({ data }) => {
  const message = JSON.parse(data);
  if (message.id === 1 && message.ok) {
    socket.send(JSON.stringify({ id: 2, type: 'subscribe', topic: 'device/virtual_box' }));
  }
  if (message.type === 'snapshot') console.log('now', message.state);
  if (message.type === 'patch') console.log('changed', message.changes, message.removed);
};
```

This example is for Node. A page from another site cannot connect.

## Messages you send

`id` is a text or a number that you choose. The result carries it.

| Message | |
| --- | --- |
| `{ id, type: "auth", token }` | First |
| `{ id, type: "subscribe", topic }`, `{ id, type: "unsubscribe", topic }` | |
| `{ id, type: "command", device, capability, value, durationMs }` | As [over HTTP](/develop/api#drive-a-device) |
| `{ id, type: "pattern", device, capability, pattern }` | |
| `{ id, type: "end_pattern", device, capability }` | |
| `{ id, type: "stop" }`, `{ id, type: "release" }` | The general stop |
| `{ id, type: "audio_on", client, name, ready }`, `{ id, type: "audio_off" }` | [Play the sounds](/develop/audio#play-sounds-in-a-client) meant for this browser or app |
| `{ id, type: "audio_report", stream, state, reason }` | What became of a sound |
| `{ id, type: "ping" }` | |

A message holds 256 KB at most.

## Messages you receive

| Message | Meaning |
| --- | --- |
| `{ id, type: "result", ok: true, … }` | Done, with `command`, `pattern` or `safety` when there is one |
| `{ id, type: "result", ok: false, error }` | Refused. `error` is as [over HTTP](/develop/api#errors) |
| `{ type: "snapshot", topic, state }` | All the values of a topic, after you subscribe |
| `{ type: "patch", topic, changes, removed }` | What changed since |
| `{ type: "closed", topic }` | The subject is gone, or you may no longer see it |
| `{ type: "identity", identity }` | What you may do has changed |
| `{ type: "audio_play", stream, url }`, `{ type: "audio_stop", stream }` | Play this sound, or make it silent at once |
| `{ type: "audio_client", client, name }`, `{ type: "audio_off" }` | The client was renamed, or forgotten |
| `{ type: "server", version }` | The version of the server, when you connect |

Results may come in another order than your messages, since each comes when its work is done.

The connection closes with `4401` when you are no longer authenticated, and with `1001` when the server stops. The server drops a client that does not answer its pings, or
that is more than 1 MiB late.

## Topics

A topic is a flat list of values. It sends a change at most every 100 ms.

| Topic | Needs | Content |
| --- | --- | --- |
| `devices` | `devices.view` | Of each device: `<id>.name`, `<id>.available`, `<id>.active` |
| `device/<id>` | `devices.view` | `available`, `attribute.<key>`, `capability.<key>`, `limit.<key>.max`, `limit.<key>.maxRise`, `pattern.<key>`, `kept.<key>`, `revision` |
| `access` | `devices.view` | What you may do: `<id>.<capability>.refusal`, `.max`, `.maxFrom` |
| `safety` | `safety.stop` | The general stop, and its result for each device |
| `audio` | `devices.view` | The audio outputs, and where sounds are heard by default |
| `automations` | `devices.view` | Of each automation: its name, whether it runs, why you may not start it |
| `automation/<id>` | `devices.view` | What it does now, and what comes next |
| `dashboards` | `devices.view` | The dashboards you see |
| `discovery` | `integrations.manage` | What is found around. The server searches while someone is subscribed |
| `store` | `integrations.manage` | Community integrations and their updates |
| `log` | `history.view` | The last 30 lines |
| `system/health` | `system.view` | Processor, memory, running time |
| `system/update` | `system.view` | Versions of the server, and an update under way |

- A value that nobody knows is null, as all those of an unreachable device are.
- When `revision` changes, read the description again over HTTP.
- Some devices are only asked for their values while someone is subscribed to them.

The [architecture document](https://github.com/rubtatex/nexum-plus/blob/main/docs/architecture.md) lists every key.
