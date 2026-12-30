# Cards

On a dashboard, every device has a plain card. Your integration can bring others. List them in `cards` of the descriptor.

```ts
cards: [
  {
    type: 'blocks',
    key: 'outputs',
    name: 'Outputs',
    blocks: [
      {
        type: 'group',
        title: 'Channels',
        blocks: [{ type: 'capabilities', layout: 'row', capabilities: ['channel_a', 'channel_b'] }],
      },
      { type: 'attributes', attributes: ['battery'] },
    ],
  },
  { type: 'custom', key: 'dial' },
],
```

Dashboards refer to the `key`: keep it for good. A device has 32 cards at most.

## Blocks

Prefer them. The interface draws them with its own controls.

| `type` | Content |
| --- | --- |
| `group` | `blocks`, under an optional `title`. Groups do not go inside groups |
| `capabilities` | Controls, in a `column` or a `row` |
| `attributes` | Values |
| `heading`, `text` | `text` |

They name capabilities and attributes of the same device. If one does not exist, the description is refused.

## Custom cards

A custom card is JavaScript, for what blocks cannot draw. Declare it in the manifest too:

```json
"cards": [{ "key": "dial", "name": "Rotation dial", "module": "cards/dial.js" }]
```

It is **one file**, up to 1 MB, that the browser runs as it is. It cannot import anything. Its default export is a class that extends `HTMLElement`:

```js
/** @import { CardContext, CardElement } from '@nexumplus/sdk/card' */

/** @implements {CardElement} */
export default class LightCard extends HTMLElement {
  #button = document.createElement('button');
  /** @type {CardContext | undefined} */
  #context;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).append(this.#button);
    this.#button.addEventListener('click', () => this.#toggle());
  }

  /** @param {CardContext} context */
  set context(context) {
    this.#context = context;
    const { state, access, translate } = context;
    const isOn = state['capability.light'] === true;
    this.#button.textContent = translate(isOn ? 'Turn off' : 'Turn on');
    this.#button.disabled = !state.available || access.light?.refusal !== null;
  }

  async #toggle() {
    if (!this.#context) return;
    const { send, state } = this.#context;
    try {
      await send({ capability: 'light', value: state['capability.light'] !== true });
    } catch (error) {
      if (error.code !== 'cancelled') this.#button.title = error.message;
    }
  }
}
```

The [dial of the virtual device](https://github.com/rubtatex/nexum-plus/blob/main/integrations/virtual/cards/dial.js) is a complete one.

### The context

`context` is set before the element is in the page, then again at each change, with a new object.

| Member | Content |
| --- | --- |
| `device` | Its description, translated |
| `state` | Its [live values](/develop/realtime#topics): `available`, `capability.<key>`, `attribute.<key>`… |
| `access` | By capability: `refusal` (null when the user may drive it), `max`, `maxFrom` |
| `config` | What the dashboard keeps for this card. Anyone may have written it: check it |
| `language`, `translate(english)` | The language, and your [translations](/develop/translations) |
| `send(command)` | Drives the device, under the same rules as any control |

### Rules

- Do not register the class with `customElements`: the interface does it.
- Show a capability whose `access` has a `refusal`, but disabled.
- `send` rejects with a `code` and a `message` in the language of the user. Show the message, except for the code `cancelled`: the user did not confirm.
- While something is dragged, call `send` every 100 ms at most.
- The card runs with the rights of whoever is signed in. Never put a text in `innerHTML`, fetch nothing, and leave the rest of the page alone.
- Stop timers in `disconnectedCallback`. The element may come back in the page.
- Use a shadow root. The font and the colour of the text are inherited. `--nexum-accent`, `--nexum-muted`, `--nexum-outline` and `--nexum-raised` are the other
  colours. Red is for the general stop. The card is 280 px wide or more.
- If the card cannot be loaded, or throws in its constructor or when it gets a `context`, the plain card replaces it.
- Browsers keep the file for as long as the `version` of the manifest is the same. Raise it with each change, or disable the cache of your browser while you work.
