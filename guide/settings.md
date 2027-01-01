# Settings of the service

A few settings are not in the interface, because the server reads them when it starts. They are in
`/etc/nexum-plus/nexum-plus.env`:

```sh
sudo nano /etc/nexum-plus/nexum-plus.env
sudo systemctl restart nexum-plus
```

A restart brings devices to their safe values and opens every lock.

| Setting | Meaning |
| --- | --- |
| `NEXUM_PORT` | Port of the interface. Running the [installer](/guide/install#run-it-again) again changes it too, and checks that it is free |
| `NEXUM_HOST` | `0.0.0.0` to be reached from the network, `127.0.0.1` from this machine only |
| `NEXUM_ALLOWED_HOSTS` | [Other names](#other-names) the machine is reached by, separated by commas, without a port |
| `NEXUM_DATA_PATH` | Folder of the data. Leave it as it is: the service may write only in the folder it was installed with |
| `NEXUM_LOG_LEVEL` | How much goes to the journal: `fatal`, `error`, `warn`, `info` (default), `debug`, `trace` or `silent` |
| `NEXUM_STORE_INDEX` | Repository of the [list of community integrations](/develop/publishing#the-list), as `owner/name` |

## Other names

The server answers only to names it knows: any IP address, `localhost`, the name of the machine, that name followed by
`.local`, and its [name on the network](#name-on-the-network). For any other name it refuses with the code `unknown_host`. This prevents a page on the internet from reaching
your server through your browser.

If you gave the machine another name in your router or in a local DNS, add it:

```ini
NEXUM_ALLOWED_HOSTS=nexum.home.arpa
```

## Name on the network

In the interface, under *Settings*, *System*, the card *Name on the network*. You need the right *Manage the system*.

| | |
| --- | --- |
| *On* | Whether the server announces a name |
| *Name* | `nexum` by default: lowercase letters, digits and dashes. The address is this name followed by `.local` |
| *Address* | The address to open, with the name the server really has |

![The card Name on the network: the name is on, and the address is http://nexum.local](../images/network-name.png)

When the server has no name, a state takes the place of the address:

| State | Meaning |
| --- | --- |
| *Checking…* | The server asks the network whether the name is free |
| *Used by another device* | The name and those that follow it, `nexum-2` to `nexum-9`, are all taken: none is announced |
| *Off* | The name is turned off |
| *No network* | The machine has no network for now. The server tries again by itself |
| *This machine only* | `NEXUM_HOST` is `127.0.0.1`: nobody else can reach the server, so nothing is announced |

- When another machine already has the name, the server takes the next one, `nexum-2.local`, and keeps it from one start to the next.
- After you change the name, open the new address and sign in again: a browser keeps a session for one name.
- The server only accepts the name it has: `nexum-2.local` is refused by the server that is `nexum.local`.
- The name is announced over mDNS, on IPv4, on the local network only. It does not change the name of the machine.

## The service itself

Do not edit `/etc/systemd/system/nexum-plus.service`: the installer replaces it. Put changes in a file of your own with
`sudo systemctl edit nexum-plus`.
