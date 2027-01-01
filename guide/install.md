# Install

You need a machine that suits the [requirements](/guide/what-it-is#what-it-runs-on), connected to the internet, and a
terminal on it: a keyboard and a screen, or SSH.

## Run the installer

```sh
curl -fsSL https://github.com/rubtatex/nexum-plus/releases/latest/download/install.sh | sudo bash
```

It asks two things:

1. **The port** of the web interface. Press Enter for 80, the usual one: the address then has no number. If
   another program uses it, the installer names that program and asks for another port. 8080 is a common choice.
2. **To continue**, after it has listed what it will do.

It then downloads Nexum+, compares the file with its published SHA-256, installs it, starts it, and waits until it
answers. This can take up to 4 minutes. At the end it shows the addresses to open.

::: danger Open it right away
The first person who opens the interface becomes the administrator. Do it as soon as the installer ends.
:::

Continue with the [first visit](/guide/first-visit).

## Open the interface

From a browser on the same network, open **`http://nexum.local`**, or `http://nexum.local:8080` with another port than 80.
The installer shows this address first, then the others.

- The server announces this name by itself: nothing else has to be installed.
- A second Nexum+ on the same network is `http://nexum-2.local`, and keeps that name.
- The first time, a browser may take two or three seconds to find the name.
- If the name does not open, use the IP address the installer showed, for example `http://192.168.1.20`.

The name is changed or turned off in [*Settings*, *System*](/guide/settings#name-on-the-network).

## Where things are

| Path | Content |
| --- | --- |
| `/opt/nexum-plus/` | The program: the present version and the one before |
| `/var/lib/nexum-plus/` | Your data: accounts, devices, dashboards, automations, history, backups |
| `/etc/nexum-plus/nexum-plus.env` | The [settings of the service](/guide/settings), the port among them |
| `/etc/systemd/system/nexum-plus.service` | The service, which starts with the machine |

The service runs as a system user named `nexum`, without administrator rights. This user may use serial ports, Bluetooth and
sound. Nothing is compiled, and no other program is changed.

## Options

Options go after `bash -s --`:

```sh
curl -fsSL https://github.com/rubtatex/nexum-plus/releases/latest/download/install.sh | sudo bash -s -- --port 8080 --yes
```

| Option | Effect |
| --- | --- |
| `--port <number>` | Uses this port instead of asking |
| `--version <x.y.z>` | Installs this version instead of the latest |
| `--yes` | Does not ask what has a usual answer. The port is then 80 unless `--port` says otherwise |
| `--uninstall` | Removes Nexum+ and keeps your data |
| `--purge` | With `--uninstall`, also deletes your data |
| `--help` | Lists the options |

The variables `NEXUM_INSTALL_PORT`, `NEXUM_INSTALL_VERSION` and `NEXUM_INSTALL_YES=1` do the same as the first three.

## Run it again

You can run the same command at any time.

- **A newer version exists**: it [updates](/guide/updates) Nexum+, after asking. Devices go to their safe values while it
  restarts.
- **You have the latest version**: it asks for the port, and moves Nexum+ if you give another one. Otherwise
  there is nothing to do.

It refuses to install a version older than yours.

## Read the journal

The server writes what happens in the journal of the system:

```sh
sudo journalctl -u nexum-plus -n 50   # the last 50 lines
sudo journalctl -u nexum-plus -f      # what comes, until Ctrl+C
```

## Uninstall

```sh
curl -fsSL https://github.com/rubtatex/nexum-plus/releases/latest/download/install.sh | sudo bash -s -- --uninstall
```

This removes the program and the service. Your data stays in `/var/lib/nexum-plus` and your settings in
`/etc/nexum-plus`. If you install again, Nexum+ finds them.

To delete them too, add `--purge`:

```sh
curl -fsSL https://github.com/rubtatex/nexum-plus/releases/latest/download/install.sh | sudo bash -s -- --uninstall --purge
```

You must type `delete` to confirm. Accounts, devices, automations, history and backups are deleted, and nothing can
bring them back.
