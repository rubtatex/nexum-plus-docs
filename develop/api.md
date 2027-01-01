# HTTP API

The interface uses only the public API, so another program can do as much. It is under `/api/v1`.

**The complete description is served by your own server**, in OpenAPI 3.1, at `/api/v1/openapi.json`. It needs no account. For each route it gives `x-access`, the
permission it needs, and `x-session-only` for what an access token can never do.

## Authentication

Create an [access token](/guide/accounts#access-tokens) of the kind **API** in the interface, with only the rights your program needs. Send it with each request:

```sh
curl -H "Authorization: Bearer $TOKEN" http://192.168.1.20/api/v1/devices
```

- A token in the address is ignored.
- `Host` must be a [name the server knows](/guide/settings#other-names).
- Everything goes over plain HTTP: anyone on the network can read the token.

## Drive a device

```sh
curl -X POST http://192.168.1.20/api/v1/devices/virtual_box/commands \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{ "capability": "channel_a", "value": 10 }'
```

`durationMs` goes with a position, and with an action that has a duration. An action has no `value`.

The answer comes once the command has left. It gives `requested`, `applied`, `limited`, `limitedBy`, and `delivery`:

| `delivery` | Meaning |
| --- | --- |
| `confirmed` | The device acknowledged it |
| `sent` | It left, but this device does not acknowledge |
| `ramping` | It is rising to `applied` |
| `superseded` | A later command replaced it |

A value outside the range of the capability is refused. **A value above a limit is lowered**: read `applied`.

The server does not ask for confirmation of a critical capability. Your program must.

## Main routes

| Route | Does |
| --- | --- |
| `GET /auth/me` | Who you are and what you may do |
| `GET /devices`, `GET /devices/:id` | Descriptions |
| `GET /devices/:id/state` | Present values |
| `POST /devices/:id/commands` | Sends a command |
| `POST /devices/:id/patterns` | Plays a [pattern](#patterns) |
| `DELETE /devices/:id/patterns/:capability` | Ends it, and goes to the safe value |
| `GET /safety`, `POST /safety/stop`, `POST /safety/release` | The [general stop](/guide/safety#the-general-stop) |
| `GET /automations`, `POST /automations/:id/start`, `POST /automations/:id/stop` | Automations |
| `GET /log` | The log |
| `GET /history/series`, `GET /history/points` | The curves |

### Patterns

```json
{
  "capability": "channel_a",
  "pattern": {
    "points": [{ "atMs": 0, "value": 10 }, { "atMs": 2000, "value": 25 }, { "atMs": 4000, "value": 10 }],
    "loop": true
  }
}
```

5,000 points at most. `durationMs`, `interpolation` (`linear` or `step`) and `with` in each point are optional. A level keeps its last value when the pattern ends by itself.

## Errors

```json
{ "error": { "code": "general_stop_active", "message": "Everything is stopped: release the stop first" } }
```

Rely on `code`. `message` is for developers, except with `command_refused`, where it is what the device says.

| Code | Meaning |
| --- | --- |
| `general_stop_active` | A general stop is active |
| `device_unavailable` | The device is unreachable |
| `value_out_of_range`, `invalid_value` | The value does not suit |
| `device_not_allowed`, `sensitivity_too_high` | A restriction of the account or token |
| `token_not_allowed` | A token can never do this |
| `mcp_token_only` | An MCP token was used here: it only works on the MCP server |
| `person_only` | Only a person may send this command: not an automation, a pattern or an assistant |
| `command_refused` | The device refused, and says why |
| `delivery_failed`, `delivery_timeout` | It did not leave, or got no answer |
| `unknown_host` | The server does not know this name |

## Assistants

An assistant does not use this API: it goes through the [MCP server](/guide/assistants), at `/api/v1/mcp`, with a token of its own kind.
