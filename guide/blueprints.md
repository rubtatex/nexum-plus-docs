# Blueprints

A blueprint is an automation that someone wrote for others to use. It does not name your devices: it asks for them. You fill in
its inputs, and you get an automation of your own.

A blueprint is [rules](/guide/rules) only, never a script.

| Kind | What it gives |
| --- | --- |
| *Automation* | A whole automation, with its triggers |
| *Actions* | A block of actions, to put among the actions of any automation |

You need the right *Manage automations* for everything on this page.

::: danger Read it before you use it
A blueprint drives your devices with **your** rights, like any automation you save. Nobody checked it. The import shows its whole
text before anything is kept: read what it sets, how high and for how long, and try it with the device off the body.
:::

## Import one

On the page *Automations*, open *Blueprints*, then *Import*.

![The preview of a blueprint before it is imported: its author, its source, its inputs and its text](../images/blueprint-import.png){width=492}

| Way | What you give |
| --- | --- |
| *GitHub* | The address of a file, `https://github.com/owner/name/blob/branch/file.yaml`, or of a gist, `https://gist.github.com/user/id` |
| *File* | A file of your computer |
| *Text* | The text, pasted |

Nexum+ shows the blueprint, its inputs and its text. *Import* keeps it.

The server reads an address on GitHub only, and only when you ask. Any other site is refused.

## Use one

**A whole automation.** On the page of the blueprint, press *New automation*. Or, on *Automations*, *New automation*, then *From a blueprint*.
Give it a name, fill in the inputs, and save. A device or a control is chosen among those that suit what the blueprint asks for.

![A new automation made from a blueprint, with its inputs filled in](../images/blueprint-use.png){width=560}

**A block of actions.** In the editor of an automation, *Action*, then *Blueprint*. Choose it and fill in its inputs.

An automation made from a blueprint **stays linked to it**: its page shows the inputs, not the rules. Everything else is as for any
automation: [whose rights it has](/guide/automations#with-whose-rights), who may start it, its limits, the general stop.

*Detach from the blueprint*, in the menu of the automation, turns it into ordinary rules that you can edit. The link does not come back.

### Critical controls

A blueprint can never accept a [critical control](/guide/rules#critical-controls) for you. When an automation made from one starts by
itself and moves a critical control, such as a lock, the form names each of them and you tick those you accept. A new version that
moves another one has to be accepted again.

## Update one

Nothing updates by itself. On the page of a blueprint that came from GitHub, *Check for a new version* reads its address again and shows:

- what changes in the text;
- the inputs added, removed or changed;
- every automation that uses it.

![What a new version of a blueprint changes, and the automation saved again with it](../images/blueprint-update.png){width=492}

*Update* then **saves each of these automations again**:

- it takes your rights, as when you save someone else's automation;
- if it is running, it is stopped and returns to its safe values;
- if it no longer suits the new version, for instance because of a new input without a default value, it is kept, shows
  *Has errors* and does not start until you fill in what is missing.

A blueprint written or pasted here has *Edit* instead. Saving it does the same to the automations that use it.

## Remove one

A blueprint that automations use is not removed. *Detach these automations* detaches them all first, then removes it.

## Write one

*New blueprint*, on the page *Blueprints*, opens the text editor. To share it, *Download* or *Copy* its text, and put it in a repository
or a gist on GitHub.

A blueprint is the text of [rules](/guide/rules), with a `blueprint` block on top and `!input` wherever a value comes from the person
who uses it.

```yaml
blueprint:
  name: Blinking light
  description: Switches something on and off a few times, and leaves it off.
  kind: actions
  author: Your name
  inputs:
    light:
      name: Light
      type: capability
      kind: toggle
    times:
      name: How many times
      type: number
      min: 1
      max: 100
      step: 1
      default: 3

actions:
  - repeat: !input times
    actions:
      - set: !input light
        to: true
      - wait: 1s
      - set: !input light
        to: false
      - wait: 1s
```

| Key of `blueprint` | |
| --- | --- |
| `name` | Required. 64 characters at most |
| `kind` | Required. `automation` or `actions`. It cannot change later |
| `description`, `author` | Shown as plain text |
| `inputs` | Each with a `name` and a `type`, and optionally a `description`. 50 at most |

| `type` of an input | What is chosen | It may also have |
| --- | --- | --- |
| `device` | A device | `integration`: only those of this integration. `has`: only those with a control of this kind |
| `capability` | A control of a device | `kind`, one or a list: `level`, `position`, `toggle`, `choice`, `action`, `number`, `text`. `unit` |
| `attribute` | A value that a device gives | `kind`, one or a list: `number`, `boolean`, `text`, `choice`. `unit` |
| `automation` | Another automation | |
| `number` | A number | `min`, `max`, `step`, `unit`, `default` |
| `duration` | A duration, such as `10s` | `min`, `max`, `default` |
| `time` | A time of day, such as `'21:30'` | `default` |
| `text` | A text, 200 characters at most | `max_length`, `default` |
| `boolean` | Yes or no | `default` |
| `choice` | One of `options`, each a value or `{ value, label }` | `default` |

An input without `default` has to be filled in.

What a blueprint may not hold:

- a script;
- another blueprint;
- the id of a device or of an automation: it would mean something else on another server, so ask for it with an input;
- `allow_critical_unattended`: only the person who uses it accepts a critical control.

`!input` stands for a whole value: `wait: !input pause`, not a part of a text.

Once its inputs are filled in, a blueprint is checked as the rules it becomes, with [the same limits](/guide/rules#limits). There are
100 blueprints at most, of 64 KB each.

Two examples for the [virtual device](/integrations/virtual) are in the repository of Nexum+, under
[`docs/blueprints`](https://github.com/rubtatex/nexum-plus/tree/main/docs/blueprints).
