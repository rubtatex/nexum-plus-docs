# Manifest

`manifest.json` is at the root of the integration. The server reads it to list the integration and to recognise devices, without loading its code.

```json
{
  "id": "acme",
  "name": "Acme box",
  "description": "Two-channel boxes, over USB.",
  "version": "1.4.0",
  "apiVersion": 1,
  "official": false,
  "transports": ["serial"],
  "discovery": [{ "source": "serial", "properties": { "vendorId": "0403", "manufacturer": "acme*" } }]
}
```

| Field | Content |
| --- | --- |
| `id` | Lower case letters, digits and underscores, starting with a letter. It never changes, and is not the one of an official integration |
| `name`, `description` | In English |
| `version` | `1.4.0`, or `1.4.0-beta.2` in lower case. Raise it with each release |
| `apiVersion` | The [first number of the SDK](/develop/sdk): 1 |
| `official` | `false`. The server ignores what a community integration says here |
| `transports` | What it uses: `serial`, `bluetooth`, `network`. The server gives nothing else |
| `discovery` | What it recognises. Optional |
| `cards` | Its [custom cards](/develop/cards#custom-cards). Optional |

## Discovery

The server compares what it finds around with the manifest of every integration, enabled or not. This is how it recommends one. One matching entry is
enough, and every property of an entry must match.

| `source` | `properties` |
| --- | --- |
| `serial` | `vendorId`, `productId` (four hexadecimal digits), `serialNumber`, `manufacturer` |
| `bluetooth` | `name`, `service` (a UUID in any form), `manufacturerId` (a number) |
| `mdns` | `type` (required, such as `_http._tcp`), `name`, `txt` (`key=value`) |

`mdns` needs the transport `network`. Text ignores case, and `*` stands for anything.

- **Do not claim a USB chip that many products share** (FTDI, CH340, CP210x) by its ids alone. Leave `discovery` out, and let the flow ask
  for the port.
- A Bluetooth device often announces neither all its services nor its name at once. Prefer the name, or write two entries.

A community integration is only recommended once it is installed: the server knows nothing of the others.
