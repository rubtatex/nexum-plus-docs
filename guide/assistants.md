# AI assistants (MCP)

Nexum+ has an [MCP](https://modelcontextprotocol.io) server: an assistant that speaks this protocol can see your devices and drive them,
within the rights of the MCP token you give it.

::: danger An assistant acts on someone
Whatever it is told, an assistant may send a value nobody asked for. Give it a token that can only do what you accept it doing by
mistake, stay within reach of **Stop everything**, and keep a way to stop that does not depend on Nexum+ ([Safety](/guide/safety)).
:::

## Turn it on

The MCP server is off until someone turns it on.

![The MCP server turned on, with its address](../images/mcp.png)

1. Open *Settings*, then *System*. You need the right *Manage the system*.
2. In the card *MCP server*, turn *Accept connections* on. The card shows the address to give to the assistant.

Turned off, it refuses every connection at once, whatever the token.

## Make a token for the assistant

In *Account*, press *Create a token* and choose **MCP** ([Accounts and tokens](/guide/accounts#access-tokens)). It holds only
what you tick, among the five rights below. It works on the MCP server and nowhere else.

![Creating an MCP token limited to a few rights](../images/token-new.png){width=400}

| For the assistant to | Give |
| --- | --- |
| See devices and their values | *See the devices* |
| Drive them | *Drive the devices*, and under *Access*: the devices, the highest sensitivity, a ceiling for each intensity |
| Stop everything | *Stop everything* |
| Start automations | *Start automations* |
| Read the log | *Read the log and the history* |

- An MCP token cannot hold *Release the stop*, and the [API](/develop/api) refuses it: an assistant has no way to release a stop.
- An automation runs with the rights of whoever wrote it. A token that may start automations can therefore set off more than it could
  drive by itself.
- Give it an expiry date. *Revoke* ends it at once, in the middle of a conversation too.
- One token per assistant: the [log](/guide/history) names the token behind each command.

## Connect the assistant

The assistant needs the address shown in the card and the token, sent as `Authorization: Bearer <token>`. The server speaks MCP over
*Streamable HTTP*. Only an MCP token is accepted there: not a session of the web interface, not an API token.

With Claude Code:

```sh
claude mcp add --transport http nexum http://nexum.local/api/v1/mcp --header "Authorization: Bearer <token>"
```

The server is on your network only, over plain HTTP: an assistant that runs on the internet cannot reach it, and Nexum+ does not help it to.
Use an assistant that runs on a machine of your network.

To check without an assistant:

```sh
curl -s http://nexum.local/api/v1/mcp \
  -H "Authorization: Bearer <token>" -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" -H "MCP-Protocol-Version: 2025-11-25" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

## What an assistant can do

It is offered only the tools its token allows at that moment.

| Tool | Does | Needs |
| --- | --- | --- |
| `list_devices`, `get_device` | Reads devices, their values, what the token may drive and how far | *See the devices* |
| `set_capability` | Sets one control of one device | *Drive the devices* |
| `start_pattern`, `end_pattern` | Plays a pattern on a control, or ends it | *Drive the devices* |
| `stop_everything` | The general stop, at once | *Stop everything* |
| `get_stop_state` | Says whether everything is stopped | *Stop everything* |
| `list_automations`, `get_automation` | Reads automations and what a run is doing | *See the devices* |
| `start_automation` | Starts one | *Start automations* |
| `stop_automation` | Stops one | *Start automations* or *Stop everything* |
| `read_log` | Reads the log | *Read the log and the history* |

Every rule holds as for anyone else: a device outside the token's list is refused, so is a control above its sensitivity, a value above
a ceiling is lowered and the assistant is told so, and nothing is accepted while everything is stopped.

**An assistant can never**: release the general stop, write or delete an automation, change a device, a limit,
a dashboard or a setting, or touch accounts, tokens, integrations and updates. It cannot use a control that its integration
keeps for a person either, such as re-arming an Airbox: the tools show it as not drivable.

## If something goes wrong

Press **Stop everything**. Then revoke the token, or turn *Accept connections* off. The log shows what the assistant sent, and what was
refused.
