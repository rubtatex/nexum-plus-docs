# SlvCtrl+ components

Drives the open-hardware components of SlvCtrl+, which have their own board and are plugged in over USB. Each one says what it is and what it can do. Nexum+
shows it.

::: warning Status
Not tried on a real component yet.
:::

## Add it

It is not detected. Plug it in, enable *SlvCtrl+ components*, press *Add a device*, and choose the port. Do this for each component.

## Controls

They depend on what the component announces:

| It announces | You get | At a stop |
| --- | --- | --- |
| A number with bounds that can be written | An intensity. Rises from its lowest to its highest value in 4 seconds at least | its lowest value |
| On or off that can be written | A switch | off |
| A list, or a text, that can be written | A choice, or a text | stays |
| Anything else, a number without bounds included | A value that is only shown | |

::: danger Tell Nexum+ what your device does
Nexum+ cannot know what a component drives. It treats every control as *High*, and takes the lowest value or *off* as safe. **This may be wrong**, for example if *off* closes
a lock. Before you use it, open its page and set the [*Safe value* and the *Sensitivity*](/guide/safety#sensitivity) of each control.
:::

## Good to know

What a component does when its cable is unplugged depends on it. Assume that it goes on.

## Messages

| Message | What to do |
| --- | --- |
| *No component answers on this port* | Another port. Some boards need a few seconds after they are plugged in |
| *This is not a SlvCtrl+ component* | Another device is on this port |
