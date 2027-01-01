# Accounts and tokens

Give each person their own account, so that you can decide what they may do and see who did what. Accounts are in *Settings*, on the page *Users*, for those with the right
*Manage users and roles*.

![Three accounts and the roles they can have](../images/users.png){width=600}

## Roles

Three roles are provided and cannot be changed.

| Right | Administrator | Controller | Viewer |
| --- | --- | --- | --- |
| See the devices | yes | yes | yes |
| Drive the devices | yes | yes | |
| Configure the devices | yes | | |
| Stop everything | yes | yes | yes |
| Release the stop | yes | yes | |
| Manage automations | yes | yes | |
| Start automations | yes | yes | |
| Edit dashboards | yes | yes | |
| Manage integrations | yes | | |
| Install community integrations | yes | | |
| Read the log and the history | yes | | |
| Set up and erase the log and the history | yes | | |
| See the system | yes | yes | yes |
| Manage the system | yes | | |
| Update the server | yes | | |
| Manage users and roles | yes | | |

For anything else, *Create a role*, or *Duplicate* an existing one, and choose the rights one by one. A role that accounts still have cannot be deleted.

![The permissions of a role](../images/role.png){width=400}

## Restrictions

Besides its role, an account can be restricted, under *Access*:

| Restriction | Effect |
| --- | --- |
| *Devices* | It drives the chosen devices only. None chosen means none |
| *Highest sensitivity* | It does not drive controls that are [more sensitive](/guide/safety#sensitivity) |
| *Ceilings* | It cannot go above a value on a control. Never above the limit of the device |
| *Expiry* | It stops working on a date |

Changes apply at once, even to what is under way.

A restricted account still **sees** every device and its state. It can always **stop everything**.

## Who may grant what

Nobody can grant what they do not have. An account that has more rights than you cannot be changed by you. One administrator at least must stay, without restriction or expiry.

## Passwords

A password has at least 10 characters. You change yours in *Account*, which ends your other sessions.

An administrator who sets a new password for someone ends their sessions and **revokes their access tokens**.

After 5 attempts to sign in within 5 minutes, an account is refused from that address for a few minutes. A session lasts 30 days from its last use.

## Access tokens

A token lets a program use Nexum+ in your name, without your password. There are two kinds, chosen when you create it
and never changed afterwards:

| Kind | For | Works on | Can hold |
| --- | --- | --- | --- |
| **API** | Your own programs | The [API](/develop/api) and its realtime channel | Any right you hold, except those listed below |
| **MCP** | An [AI assistant](/guide/assistants) | The MCP server only | *See the devices*, *Drive the devices*, *Stop everything*, *Start automations*, *Read the log and the history* |

In *Account*, press *Create a token*. Choose its kind, give it a name, tick the rights it needs, and add restrictions as for an
account. **A token has no right unless you tick it**: with none ticked, it cannot be created. It is shown **once**: copy it at
once. *Revoke* ends it.

An MCP token is refused everywhere but on the MCP server, and an API token is refused there. **An MCP token can never release
the general stop.** An API token can, if you give it *Release the stop*.

A token never exceeds your account: if yours is restricted later, the token follows. The log names the token behind each command.

**A token can never**, whatever you have:

- manage users and roles;
- install, update or remove community integrations;
- update the server;
- set up or erase the log and the history;
- change your password, or create and change tokens.

So a program that has a token can neither give itself more rights nor remove its own traces.
