# Updates and backups

::: warning Status
Updating was tried on one machine only: a Raspberry Pi 4 under Debian 13, with versions that did not come from GitHub.
:::

## Update from the interface

Open *System*. The card *Update* shows your version and, when there is one, the later version with its notes. You need the right
*Update the server*, which only an administrator has at first. An [access token](/guide/accounts#access-tokens) can never do this.

1. Press *Install*. The server downloads the version, compares it with its published SHA-256 and tries its program. **Nothing has changed yet.**
2. Read what is shown, then press *Install* again. The server refuses commands, brings devices to their safe values, **opens every lock**,
   saves the data and restarts on the new version. The page waits for it and loads itself again.

If your version is too old for the latest one, the interface names the version to install first.

### Not while a device is being driven

The server then refuses to restart, and **nothing can force it**. *In use* lists what has to end first:

| Reason | Meaning |
| --- | --- |
| *running* | An automation runs |
| *pattern playing*, *value changing* | A pattern plays, or a value is rising or on its way |
| *active* | A control is known to be away from its safe value |
| *driven just now* | It got a command in the last 10 seconds |
| *left closed by the general stop* | A lock that was [left as it is](/guide/safety#locks): the restart would open it |

A device that is out of reach, or a value that nobody knows, does not count.

### Checks

The server asks GitHub once a day whether there is a new version. It says nothing but `nexum-plus` and its version number. *Daily check*, in the menu of the card,
turns this off. *Check* asks at once. Trial versions are never offered, and nothing is installed by itself.

## Update with the installer

Run the installation command [again](/guide/install#run-it-again):

```sh
curl -fsSL https://github.com/rubtatex/nexum-plus/releases/latest/download/install.sh | sudo bash
```

It makes the same backup and has the same way back. But **it does not check whether a device is being driven**: stop everything first.

## If the new version does not work

The previous one comes back by itself, with its data as it was, if the new one:

- ends twice before it is ready, or
- is not ready within 90 seconds.

The card *Update* then says what happened.

A general stop that was active stays active through all of it.

## Return to the previous version

The version before is kept. *Go back to version…*, in the menu of the card, returns to it, one step back. It is refused while a device is driven, as an update is.

**You lose what changed since you left that version.** The interface lists it before you confirm. The data is that of that day:

- accounts, devices, dashboards and automations added since are gone;
- the passwords and access tokens of that day work again, **even those you revoked since**;
- whoever signed in since has to sign in again;
- the log and the history stay, unless the former version cannot read them.

## Backups

Before each change of version, the server saves its database and the community integrations in
`/var/lib/nexum-plus/updates/backups/`. It keeps three. The log and the history are not in them, because of their size.

These backups only serve to undo a change of version. **There is no regular backup, and no page to restore one.**

To keep a copy of your own, stop the server and copy the whole folder. Devices go to their safe values and locks open when it stops:

```sh
sudo systemctl stop nexum-plus
sudo tar -czf nexum-plus-backup.tar.gz -C /var/lib nexum-plus
sudo systemctl start nexum-plus
```

The file holds accounts, access keys and everything about your devices: keep it in a safe place.
