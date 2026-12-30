# Write an integration

An integration teaches Nexum+ to drive a kind of device. It is JavaScript or TypeScript that runs inside the server. It is made of:

- a [manifest](/develop/manifest), read without running any code;
- a [flow](/develop/flow): the questions asked to add a device;
- a **setup**: it [declares devices](/develop/devices) and [connects](/develop/transports) to them.

The server does the rest: controls, limits, rises, patterns, general stop, dashboards, automations, history.

This page builds a complete one for an imaginary box that speaks in lines of text over USB. The next pages explain each part. The
[virtual device](https://github.com/rubtatex/nexum-plus/tree/main/integrations/virtual) in the repository of Nexum+ is a larger example.

::: danger You are responsible for a stop
Your code runs in the process of the server. If it blocks the event loop, nothing can be stopped any more. Read
[Safety](/guide/safety) and [Devices and capabilities](/develop/devices) before you drive something that can hurt.
:::

## Prepare

You need Node 26. The SDK is attached to each [release](https://github.com/rubtatex/nexum-plus/releases) of Nexum+, and is not on npm. In an empty
folder with a `package.json`:

```sh
npm install --save-dev https://github.com/rubtatex/nexum-plus/releases/download/v<server>/nexumplus-sdk-<version>.tgz
npm install --save-dev typescript @types/node@26 esbuild
```

Replace `<server>` with the version of Nexum+ and `<version>` with the one of the SDK, as the release shows them.

You may use another tool than esbuild, as long as the result is [one bundle](/develop/publishing#build).

::: code-group

```json [package.json]
{
  "name": "nexum-acme",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "check": "tsc --noEmit",
    "test": "node --test",
    "build": "esbuild src/index.ts --bundle --platform=node --format=esm --target=node26 --outfile=dist/index.js",
    "pack-release": "nexumplus-pack . out"
  }
}
```

```json [tsconfig.json]
{
  "compilerOptions": {
    "target": "ES2024",
    "module": "NodeNext",
    "strict": true,
    "noEmit": true,
    "erasableSyntaxOnly": true,
    "allowImportingTsExtensions": true,
    "skipLibCheck": true,
    "types": ["node"]
  },
  "include": ["src", "test"]
}
```

:::

Node runs TypeScript as it is: no `enum`, no parameter properties, and imports end with `.ts`.

## Manifest

```json [manifest.json]
{
  "id": "acme",
  "name": "Acme box",
  "description": "Two-channel boxes, over USB.",
  "version": "0.1.0",
  "apiVersion": 1,
  "official": false,
  "transports": ["serial"]
}
```

## Code

```ts [src/index.ts]
import {
  defineIntegration,
  findPort,
  keepConnected,
  SerialLines,
  toPortOptions,
  toPortReference,
  TransportError,
  type Capability,
  type ConfigFlow,
  type Delivery,
  type DeviceDescriptor,
  type FlowContext,
  type FlowResult,
  type FormError,
  type JsonObject,
  type SerialPortReference,
} from '@nexumplus/sdk';

const SETTINGS = { baudRate: 115_200 };

interface Entry {
  port: SerialPortReference;
}

const channel = (letter: 'A' | 'B'): Capability => ({
  key: `channel_${letter.toLowerCase()}`,
  name: `Channel ${letter}`,
  group: 'Channels',
  kind: 'level',
  role: 'estim_intensity',
  sensitivity: 'high',
  min: 0,
  max: 100,
  step: 1,
  unit: '%',
  safeValue: 0,
  limits: { max: 100, maxRise: 20 },
  initialLimit: { max: 30 },
  linkLoss: 'unknown',
});

const describe = (entryId: string): DeviceDescriptor => ({
  key: `${entryId}:box`,
  name: 'Acme box',
  info: { manufacturer: 'Acme' },
  capabilities: [channel('A'), channel('B')],
});

function createFlow({ serial }: FlowContext): ConfigFlow {
  const askPort = async (errors: FormError[] = []): Promise<FlowResult> => {
    const options = toPortOptions(await serial.list());
    if (options.length === 0) return { type: 'abort', reason: 'no_port', message: 'No free serial port' };
    return {
      type: 'form',
      step: 'port',
      title: 'Where is the box plugged in?',
      fields: [{ key: 'port', label: 'Port', type: 'choice', options }],
      errors,
    };
  };
  const isAcme = async (port: SerialPortReference): Promise<boolean> => {
    const connection = await serial.open(port, SETTINGS);
    try {
      return (await new SerialLines(connection).ask('version')).startsWith('acme');
    } finally {
      await connection.close();
    }
  };
  return {
    start: () => askPort(),
    submit: async (_step, { port }) => {
      const info = findPort(await serial.list(), String(port));
      if (!info) return askPort();
      if (!(await isAcme(info))) {
        return askPort([{ field: 'port', code: 'not_acme', message: 'This is not an Acme box' }]);
      }
      return { type: 'create', title: 'Acme box', data: { port: { ...toPortReference(info) } } };
    },
  };
}

function parseEntry({ port }: JsonObject): Entry {
  if (typeof port !== 'object' || port === null || !('path' in port)) throw new Error('No port');
  return { port: port as unknown as SerialPortReference };
}

export default defineIntegration<Entry>({
  createFlow,
  parseEntry,
  setup: ({ id, serial, data, signal, log, addDevice }) => {
    let lines: SerialLines | undefined;
    const send = async (line: string): Promise<Delivery> => {
      if (!lines) throw new TransportError('closed', 'Not connected');
      await lines.ask(line);
      return 'confirmed';
    };

    const device = addDevice(describe(id), {
      send: ({ capability, value }) => send(`${capability} ${value}`),
      stop: () => send('stop'),
    });

    void keepConnected({
      signal,
      connect: async () => {
        const connection = await serial.open(data.port, SETTINGS);
        const opened = new SerialLines(connection);
        try {
          device.setInfo({ firmware: await opened.ask('version') });
        } catch (error) {
          // Otherwise the port stays taken, and the next attempt fails.
          await connection.close();
          throw error;
        }
        lines = opened;
        device.setAvailable();
        void connection.closed.then(() => {
          lines = undefined;
          device.setUnavailable();
        });
        return connection;
      },
      onError: (error) => log.warn({ err: error }, 'box unreachable'),
    });
  },
});
```

What to notice:

- `setup` returns at once. The connection is made in the background by `keepConnected`, which tries again for as long as the
  device is known.
- The flow asks the box who it is **before** it creates the entry.
- `stop` sends the one command that stops everything. The server calls it for a general stop.
- No previous value is sent after a connection. `setAvailable()` without values means that nothing is known: the server then sends the safe
  value of each channel.

## Check, build, pack

```sh
npm run check
npm test
npm run build
npm run pack-release
```

The last one writes `out/nexum-acme-0.1.0.tar.gz`, ready to [publish](/develop/publishing). [Tests](/develop/testing) shows a test of this example.
