# Patterns

A pattern is a list of values over time. The server plays it on every `level` and `position` with ordinary commands: **you have nothing to declare**.

Declare `pattern` only for a device that takes several points in one message, and implement `play`.

| Device | Declare |
| --- | --- |
| Takes one value at a time, or one position with a duration | nothing |
| Takes 100 ms made of four pulses, each with an intensity and a frequency | `{ stepMs: 25, pointsPerFrame: 4, with: ['frequency'] }` |
| Keeps several moves in advance | `{ stepMs: 100, pointsPerFrame: 3 }` on the `position` |

`with` names other numeric capabilities of the device whose value can change with each point.

## `play`

`play(frame)` is called each time the previous frame is over. A frame has `capability` and `points`. Each point has `value`, `durationMs`, and `with`: the value of each capability you named.

- For a `level`, each point lasts exactly `stepMs`, and a frame 20 ms at least.
- For a `position`, `stepMs` is the shortest move, and `durationMs` is the time to get there.

Values are already within every limit.

## Rules

- **What a frame still holds must be dropped as soon as `send` or `stop` is called.** Otherwise a stop is late by a frame.
- Do not repeat frames with a timer of your own. If the device goes on by itself after the last one, `send` or `stop` must end that.
- If `play` takes too long, frames are skipped, not sent late.
- Two channels of a device arrive in two calls. If one message carries both, keep the last frame of each and send the message a moment after the first
  call.
- After the last frame of a level, `send` gives the value to hold.
