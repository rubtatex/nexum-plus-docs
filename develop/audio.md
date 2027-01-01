# Sound

Since the SDK 1.1, an integration can play sounds and bring audio outputs. A client can play the sounds of the server.
Where a sound is heard is never the choice of the integration: people choose it, [for the server and for each device](/guide/audio).

`audio` of the entry is from the server, which may be older than your copy of the SDK: look whether it is there.

```ts
setup: ({ addDevice, audio }) => {
  if (!audio) throw new Error('This server is too old to play sounds');
  // …
},
```

## Play a sound

Declare `playsAudio: true` on the device, then give raw samples: signed 16-bit integers, little endian.

```ts
const voice = addDevice({ ...DESCRIPTOR, playsAudio: true }, driver);
const sound = audio.play(voice, {
  format: { encoding: 's16le', sampleRate: 22_050, channels: 1 },
  samples: engine.stdout,
});
await sound.ended;
```

- `samples` is read as it is heard, so write it as it comes: a long text starts before it is complete.
- `ended` resolves when the sound has ended on every output, or was stopped by anyone. It rejects with an `AudioError` when nobody
  heard it (`no_output`, `failed`), or with the error of `samples`. One output that fails among several is no error: the interface shows it.
- When `ended` settles, stop what was making the samples.
- `play` throws while the general stop is active, and the general stop ends your sounds. Bound by yourself what could go on for ever.
- An output plays one sound at a time: yours takes the place of what it plays, whichever device that comes from, and the next one takes
  the place of yours. `ended` then resolves, as after a stop, once yours has nowhere left to play.

## Bring an output

An output is a speaker, or anything that plays.

```ts
const output = audio.addOutput({
  key: 'kitchen',
  name: 'Kitchen',
  play: async ({ getUrl }) => {
    await speaker.playUrl(getUrl(speaker.address));
    return { ended: speaker.waitUntilIdle(), stop: () => speaker.stop() };
  },
});
```

| Member of the sound | For |
| --- | --- |
| `getUrl(peer?)` | A speaker that fetches by itself. A WAV it reads without signing in, at an address nobody can guess, only while this sound lasts on this output. Its length is not known in advance. Give the address of the speaker, so that it gets one it can reach |
| `openSamples()` | A link of your own: the samples from the beginning, as they come |
| `format` | Sample rate and channels |

- `ended` settles once it is no longer heard, not once it was sent.
- `stop` must make it silent at once. It has one second: the general stop does not wait longer.
- One sound at a time: `play` is called once the former one was stopped, or had its second. A `stop` that comes late, because `play` took
  long to answer, must not end the sound that followed.
- `setAvailable(false)` when the speaker cannot be reached. Outputs disappear with the entry.

The address `getUrl` gives is on plain HTTP, like the rest of the server.

## Tests

`FakeAudio`, from `@nexumplus/sdk/testing`, stands for `audio`: `sounds` holds what was played, `outputs` what was added.

## Play sounds in a client

A browser or an app becomes an output by saying so on the [realtime](/develop/realtime) connection.

1. Choose an id at random, once, and keep it: 16 to 64 letters, digits, `_` or `-`. It belongs to the account that used it first
   (`audio_client_taken` for another one).
2. Send `{ id, type: "audio_on", client, name, ready }`. `name` counts the first time only. `ready` is false while the client cannot play
   without a click; send the message again when that changes.
3. On `{ type: "audio_play", stream, url }`, read `url` with the same session or access token and play it. It is a WAV sent as it is made.
4. Tell what becomes of it: `{ type: "audio_report", stream, state }`, with `started`, `ended` or `failed`. With `failed`, `reason: "blocked"`
   says that the client waits for a click.
5. On `{ type: "audio_stop", stream }`, make it silent at once. A client plays one sound at a time: the `audio_stop` of the former one
   always comes before the next `audio_play`.

`{ type: "audio_off" }` from you turns it off. From the server, it says that someone forgot this client: choose a new id if sound is turned
on again.

| Route | Does | Needs |
| --- | --- | --- |
| `GET /audio` | Lists the outputs and the default | `devices.view` |
| `PUT /audio/default` | Chooses where sounds are heard by default. `{ "targets": null }`: automatic | `system.manage` |
| `PUT /devices/:id/audio` | Chooses it for one device. `{ "targets": null }`: the default | `devices.configure` |
| `POST /audio/test` | Plays a tone of 0.6 s on `targets`, or on the default with `null`. Answers `{ "failures" }`, the outputs that did not play it. 409 during a general stop | `system.manage` |
| `GET /audio/clients`, `DELETE /audio/clients/:id` | Lists the browsers and apps, forgets one | `system.manage` |
| `PATCH /audio/clients/:id` | Renames one | Its own account, or `system.manage` |

A target is the id of an output (`server:<name>`, `client:<id>`, `integration:<entry>:<key>`) or `clients`, for every connected browser and app.
