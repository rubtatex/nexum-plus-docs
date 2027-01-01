# Automations

An automation drives devices by itself: at a time of day, when a value changes, or when someone starts it. Several can run at once.

There are two kinds:

- **Rules**: a list of actions, made in a visual editor or written as text. This suits most needs. See the [reference](/guide/rules).
- **Script**: JavaScript, for what rules cannot say. See the [reference](/guide/scripts).

A [blueprint](/guide/blueprints) is an automation written by someone else, in which you only fill in your devices and your values.

To try them without risk, use a [virtual device](/integrations/virtual).

## Create one

On the page *Automations*, press *New automation*, then *Rules*, *Script* or *From a blueprint*. You need the right *Manage automations*, which
administrators and controllers have.

![The visual editor: two triggers, a condition and four actions](../images/automation-editor.png){width=520}

An automation without a trigger is started with its button *Start*, on its page, in the list and on its card of a dashboard. The trigger
*Button* gives that button a text of your own.

For rules, *Visual* and *Text* show the same automation in two ways. You can go from one to the other at any time, and your
comments stay in the text. *Insert a reference* writes the name of a device and of its control for you.

![The same automation in the text editor](../images/automation-text.png){width=520}

Problems are shown as you write, with their line. An automation with errors cannot be saved. One that was right may get errors later, when a device it
uses is removed: it then no longer starts.

In *Settings*: the name, the icon, *Enabled* (a disabled automation does not start at all), and *Can be started by*, the roles that may
start it by hand.

## With whose rights

**An automation acts with the rights of the last person who saved its content**, not of the person who starts it. The interface shows this as *Rights:*
followed by a name. If you save someone else's automation, it takes yours.

These rights are read at each command. If its owner is restricted, the automation is too, at once. If its owner is
deleted, disabled or expired, it cannot start until someone else saves it.

So starting an automation can do more than you could do by hand. That is why each one says which roles may start it.

## While it runs

![A running automation: the step under way, the time left, the next step and what it drives](../images/automation-run.png)

Its page, or its card on a dashboard, shows:

- **Now** and **Next**: the action in progress, the time left, and the action to come. A random value or duration is drawn before
  its turn, so what is shown is what will be used;
- **Drives**: every control it may move;
- **Log**: its last lines.

## Take a control back

Move a control by hand while an automation drives it: it is yours. The automation goes on without it, and lists it under *Taken back*. *Give back* returns it to the
automation. It also gets it back the next time it starts.

A knob turned on the device itself does not count as taking back.

If two automations write to the same control, the last one to write has it.

## How it ends

| End | What it had set |
| --- | --- |
| *Completed*: after its last action | Stays as it is, a looped pattern included, unless it ends with `finish: safe` |
| *Stopped*: by someone, by another automation, or because it was saved, disabled or deleted | Returns to its safe value |
| *Failed*: a command was refused, a device was lost, or a script has an error | Returns to its safe value |
| *Restarted* | Kept by the new run. Patterns end |
| *Ended by the general stop* or *with the server* | Everything is stopped |

What you took back, and what has no safe value, stays as it is. **So does a lock that you chose to
[leave as it is](/guide/safety#locks) at a general stop: it stays closed.**

::: warning An automation has no time limit
It runs for as long as its author wrote. A value set by an automation that is *Completed* stays. End with `finish: safe` unless you want this.
:::

Nothing starts again by itself after a general stop or a restart of the server. Triggers go on working once the stop is released.

## Limits

100 automations, 20 running at once, 4 of them scripts.
