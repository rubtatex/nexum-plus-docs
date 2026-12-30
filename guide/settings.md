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

The server answers only to names it knows: any IP address, `localhost`, the name of the machine, and that name followed by
`.local`. For any other name it refuses with the code `unknown_host`. This prevents a page on the internet from reaching
your server through your browser.

If you gave the machine another name in your router or in a local DNS, add it:

```ini
NEXUM_ALLOWED_HOSTS=nexum.home.arpa
```

## The service itself

Do not edit `/etc/systemd/system/nexum-plus.service`: the installer replaces it. Put changes in a file of your own with
`sudo systemctl edit nexum-plus`.
