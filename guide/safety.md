# Safety

This page says what Nexum+ does to keep devices under control, and what it cannot do. Read it before you connect a device.

::: danger What no software can promise
A stop goes through the server, the cable or the radio, and the device. If one of them fails, the device may go on.
Always keep a way to stop that does not depend on Nexum+: unplug the device, turn it off, or be able to remove it. Do not use a device that
can trap someone without a mechanical way out.
:::

## The general stop

**Stop everything** is at the top of every page. One press is enough: it asks nothing.

![The red Stop everything button](../images/stop-button.png){width=205}

1. Everything under way ends: values that are rising, patterns, commands that are waiting, automations.
2. All devices are stopped at the same time, including those that Nexum+ believes unreachable. If a device
   has a stop command of its own, that is what it gets. Otherwise, or if that command fails, each of its controls goes to
   its safe value. Nexum+ waits 1.5 seconds at most for each of these two attempts.
3. From then on every command is refused and no automation starts, until someone releases the stop.

### What each kind of control does

| Control | At a general stop |
| --- | --- |
| Intensity (vibration, e-stim, rotation, inflation, heat…) | Goes to its safe value, usually 0 |
| Switch | Goes to its safe value, usually off |
| Lock | **Opens**, unless you chose [otherwise](#locks) for this lock |
| Position, stroke | Has no safe value: moving is not safer than staying. It stays where it is, or ends its move there if the device can do it |
| Mode, frequency and other settings | Usually have no safe value: they stay as they are. A few have one, such as the *Power range* of a 2B |
| Action (a sound, a single trigger) | Nothing is sent, unless the device has a stop command that ends it |

The page of each [integration](/integrations/) says what is particular to a device.

### What it answers

A red notice shows who stopped, when, and the result for each device:

![Everything is stopped: each device confirmed it, and a button releases the stop](../images/stopped.png)

| Result | Meaning |
| --- | --- |
| *stop confirmed* | The device acknowledged it |
| *stop sent, not confirmed* | It was sent, but the device did not answer, or never answers. **Check it yourself** |
| *stop not sent* | The device is out of reach or refused. **It may still be running** |
| *stopping* | Under way |

The button itself says where the stop stands: *Stopping…*, then *Stopped*, or *Stop incomplete* as long as one device shows
*stop sent, not confirmed* or *stop not sent*.

You can press it again at any time: everything is sent once more. If the interface cannot reach the server,
it says *Stop not sent*, and the button becomes *Stop everything again*.

### Releasing it

**Release the stop** lets commands through again. Nothing starts again by itself: values stay where the stop left them, and
automations stay ended.

| | Administrator | Controller | Viewer |
| --- | --- | --- | --- |
| Stop everything | yes | yes | yes |
| Release the stop | yes | yes | no |

Restrictions of an account or an access token never prevent it from stopping everything.

### It lasts

The stop stays active when the server restarts, after a power cut, and through an [update](/guide/updates) or a return to the previous version. A device
that comes back during a stop is stopped too.

## Locks

A lock opens at a general stop, so that someone can always get free. You can change this for each lock that allows it: on the page of the
device, under *General stop*, choose *Leave as it is* instead of *Open*.

A lock left closed appears in the red notice as *left closed*. It can still be opened from there while everything is
stopped, by anyone who may drive it.

Whatever this setting says, **every lock opens** when:

- the server stops or restarts, an update included;
- its integration is disabled;
- its configuration is reloaded or removed.

An automation that ends by returning to safe values opens the locks it closed, **except** those set to *Leave as it is*. If you use
this setting, make the automation open the lock itself.

## Limits

A limit holds for everyone and everything that sends a command: people, automations, other programs.

![The limits of a device: the ceiling and the rise of each control](../images/limits.png){width=352}

- **Ceiling**: the highest value the device can get. A command above it is lowered to it.
- **Maximum rise**: how fast an intensity may go up, per second. Going down is never slowed.

Each device comes with its own limits. Some also start with a **cautious ceiling**, for example 50 % on an e-stim
box. To change them, open the page of the device, then *Limits*. You can lower a limit, or raise it back up to what the
device allows. This needs the right *Configure the devices*.

An account or an access token can have [lower ceilings](/guide/accounts#restrictions) of its own. The lowest one applies.
A ceiling never prevents a value from going to safety.

## Sensitivity

Each control has a sensitivity, which says what it can do to someone:

| Sensitivity | Meaning | Examples |
| --- | --- | --- |
| None | No effect on anybody | a light |
| Low | Felt, harmless | vibration |
| High | Can hurt when misused | e-stim, constriction |
| Critical | Can injure or trap | inflation, heat, a lock |

- A critical control asks for confirmation when it leaves its safe value.
- An automation with a critical control does not start by itself, unless its author [allows it](/guide/rules#critical-controls).
- An account can be limited to a highest sensitivity.

For devices that people build themselves, Nexum+ cannot know what a control does. It treats all of them as *High*. On the page of the
device, *Safety* lets you choose the safe value and the sensitivity of each control.

## When something is lost

### The device no longer answers

It becomes *Unreachable* and its values are shown as unknown. **What it does then depends on the device**:

| Behaviour | Meaning |
| --- | --- |
| Stops | It stops by itself |
| Keeps | It goes on with its last values |
| Unknown | Nothing says. Assume that it goes on |

The page of each integration gives it. Automations that need the device end, unless the action is marked as optional.

When the device comes back, its previous values are **not** sent again. What Nexum+ does not know is brought to its safe
value.

### The server stops

When the server stops normally, restarts, or fails on an unexpected error, it first brings every device to its safe values and opens
every lock. It allows 5 seconds for this.

**After a power cut, or if the server is killed, nothing can be sent.** Each device then does what the table above says.

### The browser is closed or loses the network

The server goes on: values stay, patterns and automations continue. The interface shows *Connection lost. Reconnecting…*

To stop, use another device on the network, or the device itself.

### Someone loses their rights

If an account is disabled, expires, signs out or is restricted, a pattern or a rise it started ends at the safe value.
A value that was already reached stays.

## Community integrations

The code of an [integration](/guide/community) runs inside the server with all its rights. A badly written one can block the server, and a blocked server cannot stop
anything. Install only what you trust.
