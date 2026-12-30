# Virtual device

Simulates a box. Use it to discover the interface and to try automations. It drives nothing.

## Add it

It is not detected. Enable *Virtual device*, press *Add a device*, and choose a name, the number of channels (2, 3 or 4), and whether it has a lock.

You get two devices.

### The box

| Control | Key | Range |
| --- | --- | --- |
| Channels | `channel_a` to `channel_d` | 0 to 90 %. Start limited to 45 %, rise by 50 % per second at most |
| Mode | `mode` | `continuous`, `pulse`, `waves` |
| Frequency | `frequency` | 5 to 200 Hz. Only has an effect in *Pulse* and *Waves* |
| Rotation | `rotation` | -100 to 100: the sign is the direction |
| Stroke | `stroke` | Position, 0 to 100 |
| Light | `light` | on or off |
| Lock | `lock` | Critical: asks for confirmation |
| Beep | `beep` | Action, 100 ms to 5 s |
| Message | `message` | A text |

It also gives `battery`, `temperature`, `charging` and `activity`.

### Its simulator

It makes the box behave badly, to see what Nexum+ and your automations do:

- *Reachable*: turn it off to lose the box;
- *Acknowledges commands*: turn it off to get *sent, not confirmed*;
- *Refuses commands*;
- *Turn a knob on the box*: changes a value from the device.

The examples of the [rules](/guide/rules) use a virtual device named *Virtual box*, whose id is `virtual_box`.
