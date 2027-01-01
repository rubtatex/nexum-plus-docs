# E-Stim Systems 2B

Drives the two-channel e-stim box 2B, over its Digital Link cable.

## What you need

- A 2B, and its Digital Link cable plugged into the machine of Nexum+.

## Add it

It is not detected. Turn it on, enable *E-Stim Systems 2B*, press *Add a device*, and choose the port of the cable.

## Controls

| Control | Range | At a stop |
| --- | --- | --- |
| *Channel A*, *Channel B* | 0 to 100 %. **Start limited to 50 %**, rise by 20 % per second at most | 0 |
| *Mode* | *Pulse*, *Bounce*, *Continuous*, *A split*, *B split*, *Wave*, *Waterfall*, *Squeeze*, *Milk*, *Throb*, *Thrust*, *Random*, *Step*, *Training* | stays |
| Settings of the mode | 2 to 98. Their names depend on the mode | stay |
| *Power range* | *Low* or *High* | *Low* |

Changing the *Power range* brings both channels to 0.

A stop uses the command of the box that turns both channels off at once, then checks that the box says so.

The battery is shown, and whether the channels are joined.

## Good to know

::: danger If the cable is unplugged
Nothing says that the box stops. Assume that it goes on, and turn it off.
:::

## Messages

| Message | What to do |
| --- | --- |
| *This is not a 2B* | Another port, or the box is off |
| *No free serial port* | The cable is not seen, or it is already used |
