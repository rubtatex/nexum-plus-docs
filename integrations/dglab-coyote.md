# DG-LAB Coyote

Drives the two-channel e-stim boxes Coyote 2.0 and Coyote 3.0, over Bluetooth.

::: warning Status
Tried on a Coyote 3.0. The 2.0 is not tried on a device yet. The official documentation of DG-LAB leaves a few points open, such as which output of the 2.0 is A
and which is B. Check both before you use it.
:::

## What you need

- A Coyote 2.0 or 3.0.
- A Bluetooth adapter on the machine of Nexum+. A Raspberry Pi 4 or 5 has one.
- The application of DG-LAB closed, or disconnected from the box.

## Add it

Turn on the Coyote. It appears under *Detected*. You can also press *Add a device*: Nexum+ looks for it and asks *Which Coyote?*

## Controls

For each channel:

| Control | Range | At a stop |
| --- | --- | --- |
| *Strength* | 0 to 200. **Starts limited to 50**, rises by 20 per second at most | 0 |
| *Waveform* | *Steady*, *Pulse*, *Wave*, *Heartbeat*, *Climb*, *Sweep* or *None* | stays |
| *Frequency* | 1 to 100 Hz | stays |
| *Pulse intensity* | 0 to 100 %, only with the waveform *None* | 0 |

*None* leaves *Pulse intensity* to you or to an automation, to make a waveform of your own.

The battery is shown.

## Good to know

- When the link is lost, the output stops, according to DG-LAB.
- The knobs of the box go on working, and the interface follows them.
- On a 3.0, Nexum+ writes its *Ceiling* into the box as its own soft limit. This also replaces the frequency and intensity balance that you may have
  set in the application of DG-LAB.

## Messages

| Message | What to do |
| --- | --- |
| *No Coyote found* | Turn it on, bring it closer, and disconnect it from the phone |
