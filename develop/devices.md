# Devices and capabilities

`setup` declares the devices of an entry with `addDevice(descriptor, driver)`, which returns a handle. It must return within 15 seconds: connect in the
background.

## Descriptor

| Field | Content |
| --- | --- |
| `key` | Identifies the device for good among all those of the integration: an address, a serial number |
| `name` | Used the first time only. The user may rename the device |
| `info` | `manufacturer`, `model`, `firmware`, `hardware`, `serialNumber`, all optional |
| `attributes` | Values that are only read |
| `capabilities` | What can be driven |
| `cards` | [Cards](/develop/cards) for dashboards |
| `minCommandIntervalMs` | Shortest time between two commands to one capability. 50 unless you say otherwise |

An **attribute** has a `key`, a `name`, a `role` and a `kind`: `number` (with `unit`, `min`, `max`), `boolean`, `text` or `choice` (with `options`).

Roles of attributes: `battery`, `signal`, `temperature`, `pressure`, `force`, `heart_rate`, `breathing_rate`, `motion`, `position`, `contact`, `duration`,
`status`, `other`.

## Capabilities

The `kind` says how it is driven.

| `kind` | Value | Also declares |
| --- | --- | --- |
| `level` | A number: an intensity. A signed range is a direction and a strength | `min`, `max`, `step`, `unit?` |
| `position` | A number to reach over a duration | the same, and `duration` |
| `number` | A number: a setting such as a frequency | `min`, `max`, `step`, `unit?` |
| `toggle` | true or false | |
| `choice` | One of its options | `options` |
| `text` | A text to show or say | `maxLength` |
| `action` | None: it happens once | `duration?` |

The `role` says what it means. Use `other` rather than one that is only close.

- Felt: `vibration`, `estim_intensity`, `shock`, `rotation`, `oscillation`, `stroke`, `constriction`, `inflation`, `suction`, `heat`
- Restraint: `lock`
- Settings of an output: `mode`, `frequency`, `pulse_width`, `speed`, `range`, `ramp`
- Others: `fluid`, `light`, `sound`, `speech`, `message`, `power`, `other`

`group` shows several together, such as *Channel A*. `when: { capability: 'mode', in: ['pulse'] }` says that it only has an effect in some modes. It forbids nothing.

## Safety

### Sensitivity

| `sensitivity` | For |
| --- | --- |
| `none` | No effect on anybody: a light |
| `low` | Felt, harmless whatever the value |
| `high` | Can hurt when misused: e-stim, shock, constriction |
| `critical` | Can injure or trap: inflation, heat, a lock |

From `high`, the device is refused unless the capability states:

- **`linkLoss`**: what the device does by itself when the link is lost. `stops`, `keeps` or `unknown`. Write what the manual says, or what you
  tried on the device. Otherwise write `unknown`.
- **`limits`**: `max` for a number, `maxActiveMs` for the other kinds. `maxActiveMs: null` states that no such limit is needed.

### Safe value

`safeValue` is what a stop sends. `null` means that nothing is sent, neither by a stop nor on connection: for a mode, or for a place, since moving is not
safer than staying. From `high`, `null` is only accepted if the driver has a `stop`.

### Limits

| Field | Effect |
| --- | --- |
| `limits.max` | The highest value ever sent. No user can go above |
| `limits.maxRise` | The highest rise per second, for a `level`. The server applies it: do not write ramps |
| `limits.maxActiveMs` | The longest time away from the safe value. The server then brings it back |
| `initialLimit` | A cautious limit to start from, `max` and `maxRise`. The user may raise it up to `limits`, or remove it |

### Special cases

- `isStopOptional: true`, for the role `lock` only: the user may choose that a general stop leaves the lock as it is. Its key then comes in `keep`: do not touch it.
  Never keep it closed by yourself.
- `isAdjustable: true`: for what you cannot judge, such as the outputs of a device that people build. Declare the most cautious `safeValue` and
  `sensitivity`: whoever configures the device may choose others. `stop` is then required, and must use the `safeValues` it receives.
- `isPersonOnly: true`: for what no program may do by itself, such as re-arming after an emergency stop. A signed-in person and an API token
  may send it; an automation, a pattern and an AI assistant are refused with `person_only`. Its `safeValue` is `null`, since the server never
  sends it, and it goes with neither `pattern`, `isAdjustable` nor `isStopOptional`. It is there since the SDK 1.1: an earlier server refuses
  the description, so leave the capability out when the entry has no `audio`.

## Driver

The driver is what the server calls.

| Function | When |
| --- | --- |
| `send({ capability, value, durationMs })` | For each command, checked and limited |
| `stop({ keep, safeValues })` | To stop everything at once. Optional |
| `play(frame)` | For a device that takes [several points at once](/develop/patterns). Optional |
| `setCeilings(ceilings)` | For a device that has a ceiling of its own. Optional |
| `watch()` | While someone looks at the device. Returns how to end. Optional |

**`send`** resolves with `confirmed` when the device acknowledges, `sent` when it cannot, and rejects when the command did not leave. It is not called again for
the same capability before it settles.

If the device refuses for a reason worth telling, throw `new CommandRefusal('no_pattern', 'No pattern is running')`. Whoever sent the command reads this message,
translated. Any other error is only logged.

**`stop`** must work whatever is being sent, and resolve within **1.5 seconds**. If it fails or takes longer, the server sends the safe values one by
one. Provide it if your device has one command that stops everything.

**`watch`** is the only place to poll values: it costs radio and battery.

## Handle

| Function | Use |
| --- | --- |
| `setAvailable(values?)` | The device answers. Give the values it has: what you do not report is brought to its safe value |
| `setUnavailable()` | It no longer answers |
| `report({ attributes, capabilities })` | Values that changed by themselves: a sensor, a knob |
| `override(capabilities)` | The device itself changed them, and what was under way no longer applies, such as outputs back to 0 after a change of mode |
| `describe(descriptor)` | Replaces the description. The key cannot change |
| `setInfo(info)` | Completes the information, such as the firmware |

Never send previous values again when a device comes back.

## The end

When the entry ends (disabled, reloaded, removed, or server stopping), the server first makes the devices safe. Then `signal` is aborted, and the function that
`setup` returned is called, with the links still open. Everything you started must end with `signal`: your code stays in memory until the server restarts.
