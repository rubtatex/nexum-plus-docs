# Rules reference

Rules are written in YAML. The visual editor writes the same text.

The examples use a [virtual device](/integrations/virtual) with its default name, whose id is `virtual_box`.

```yaml
# Every evening on weekends: slowly up, hold, then back to safety.
triggers:
  - time: '21:30'
    days: [fri, sat]
actions:
  - set: virtual_box.channel_a
    to: 20
    over: 30s
    note: Warming up
  - wait: 5m
  - finish: safe
```

## Structure

| Key | Content |
| --- | --- |
| `triggers` | What starts it, any of them. Without it, or with a `button` alone, it starts by hand only. 20 at most |
| `conditions` | What must be true when a trigger fires, all of them. A start by hand ignores them |
| `when_running` | What a trigger does while it runs already: `ignore` (default) or `restart` |
| `allow_critical_unattended` | See [critical controls](#critical-controls) |
| `actions` | What it does, in order. Required |

An unknown key is an error. Anchors, aliases and tags of YAML are not accepted.

### How to name things

- A control or a value is `device.key`: `virtual_box.channel_a`. *Insert a reference* in the editor finds them.
- `capability` is for what can be driven, `attribute` for what is only read, such as a battery.
- A **duration** is `10s`, `1m30s`, `1h30m`, `1.5s` or `500ms`.
- A **time of day** is `'21:30'`, in quotes, in the time of the machine.
- `{ between: [10, 20] }` draws a number or a duration at random, where the tables below say so.

## Triggers

| Trigger | Fires |
| --- | --- |
| `time: '21:30'`, optionally `days: [mon, tue, wed, thu, fri, sat, sun]` | At that time. A time that passes while the server is off is not caught up |
| `attribute` or `capability`, with `is`, `above`, `below` | When the value begins to suit. It must have been known and not suit before |
| `attribute` or `capability`, with `changes: true` | When the value changes |
| `device`, with `becomes: available` or `unavailable` | When the device comes or goes |
| `automation`, with `ends: completed`, `stopped`, `failed` or `any` | When another automation ends |
| `button: true`, or `button: 'Good evening'` | Never by itself: it is the start by hand, and its text, 40 characters at most, is written on the button in place of *Start*. One at most |

`above` and `below` can go together. For a trigger to fire again, the value must stop suiting first. Two automatic starts are at least one second
apart.

```yaml
triggers:
  - attribute: virtual_box.battery
    below: 20
  - device: virtual_box
    becomes: available
  - capability: virtual_box.light
    changes: true
actions:
  - act: virtual_box.beep
```

## Conditions

Conditions are used in `conditions`, `wait_until`, `until` and `if`.

| Condition | Met when |
| --- | --- |
| `attribute` or `capability`, with `is`, `above`, `below` | The value suits |
| `device`, with `is: available` or `unavailable` | The device is there, or not |
| `after`, `before`, `days` | The time suits. `after` is included, `before` is not. `after: '22:00'` with `before: '02:00'` goes past midnight |
| `all: [...]` | All of them are met |
| `any: [...]` | One of them is met |
| `not: {...}` | It is not met |

A value that nobody knows, because its device is unreachable, meets no condition, not even inside `not`.

```yaml
triggers:
  - time: '20:00'
conditions:
  - device: virtual_box
    is: available
  - any:
      - attribute: virtual_box.battery
        above: 50
      - attribute: virtual_box.charging
        is: true
actions:
  - set: virtual_box.light
    to: true
```

## Actions

Every action accepts `note`, a text of 100 characters at most that is shown while it runs.

An action marked *optional* accepts `optional: true`: if it fails, or if the device is not there, the automation goes on. Without
it, the automation ends as failed.

### Move something

| Action | Does |
| --- | --- |
| `set` | Gives a value to a control. *Optional* |
| `act` | Triggers an action, such as a sound. `for` gives its duration. *Optional* |
| `play` | Plays a [pattern](#patterns). *Optional* |
| `end_pattern` | Ends the pattern of a control, which goes to its safe value. *Optional* |

`set` takes `to`, the value, or `between` for a number drawn at random. `over` makes it change gradually, for up to 24 hours. It works on
intensities and positions.

### Wait

| Action | Does |
| --- | --- |
| `wait` | Waits, from `100ms` to 7 days. `between` draws the duration |
| `wait_until` | Waits for a condition, `at_most` for a duration if you give one |

### Choose and repeat

| Action | Does |
| --- | --- |
| `repeat` | Repeats `actions`: a number of times, `between`, or `forever`. `until` is a condition that ends it |
| `choose` | A list of `if` and `actions`: the first one that is met is used, otherwise `else` |
| `pick` | One of several `actions` at random. `weight` makes one more likely |
| `together` | Up to 8 lists of `actions` at the same time. Goes on once all have ended |

### Other automations, and the end

| Action | Does |
| --- | --- |
| `start_automation`, `stop_automation` | Starts or stops another one, by its id |
| `finish` | Ends here. `safe` returns to safe values, `as_is` leaves everything |

```yaml
actions:
  - repeat: { between: [3, 6] }
    until: { attribute: virtual_box.battery, below: 20 }
    actions:
      - pick:
          - weight: 3
            actions:
              - set: virtual_box.channel_a
                to: { between: [10, 20] }
                over: 5s
          - actions:
              - act: virtual_box.beep
                for: 1s
                optional: true
      - wait: { between: [5s, 20s] }
  - choose:
      - if: { capability: virtual_box.light, is: true }
        actions:
          - set: virtual_box.light
            to: false
    else:
      - wait: 1s
  - together:
      - actions:
          - set: virtual_box.channel_a
            to: 0
            over: 10s
      - actions:
          - set: virtual_box.channel_b
            to: 0
            over: 20s
  - finish: safe
```

## Patterns

`play` makes an intensity or a position follow points over time.

| Key | Meaning |
| --- | --- |
| `points` | Each has `at`, a duration from the start, and `value`. 1,000 at most |
| `lasts` | Duration of the whole pattern, when it is longer than its last point |
| `loop` | `true` to start again at the end |
| `for` | With `loop`, how long it repeats. `between` draws it |
| `interpolation` | `linear` (default) goes gradually from a point to the next, `step` jumps |

A point may also have `with`: values for other controls that the device accepts at the same time, such as the frequency of each pulse.

```yaml
actions:
  - set: virtual_box.mode
    to: pulse
  - play: virtual_box.channel_a
    points:
      - { at: 0s, value: 5, with: { frequency: 50 } }
      - { at: 2s, value: 25, with: { frequency: 80 } }
      - { at: 4s, value: 5, with: { frequency: 50 } }
    loop: true
    for: 1m
  - finish: safe
```

With `loop` and without `for`, the pattern goes on while the next actions run. It then ends with `end_pattern`, with another command on the
same control, or when the automation is stopped.

[Limits](/guide/safety#limits) apply to every point. If the pattern rises faster than the *Maximum rise*, the device follows
more slowly.

## Controls kept for a person

A few controls can only be used by a person, such as re-arming an Airbox after its emergency stop. The editor does not offer them, and a
text that uses one is not saved.

## Critical controls

A [critical](/guide/safety#sensitivity) control can injure or trap. When someone starts an automation that uses one, the interface asks for confirmation. With
`triggers`, nobody is asked. So such an automation does not start by itself unless you write:

```yaml
allow_critical_unattended: true
triggers:
  - time: '22:00'
actions:
  - set: virtual_box.lock
    to: true
  - wait: 10m
  - set: virtual_box.lock
    to: false
```

::: danger
Someone may be locked in, or a device may inflate or heat, while nobody is watching. Think about what happens if the server
loses power, or if the automation fails, before the end. A lock set to [*Leave as it is*](/guide/safety#locks) is not opened by `finish: safe`,
nor when the automation is stopped or fails.
:::

## Limits

| | |
| --- | --- |
| Text | 64 KB |
| Actions, those inside others included | 500 |
| Conditions | 200 |
| Actions inside actions | 8 levels |
| Pace | 50 actions at once, then 20 per second |
