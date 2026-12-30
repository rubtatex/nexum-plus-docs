# Buttplug (Intiface)

Drives the toys that are connected to [Intiface Central](https://intiface.com/central/) or Intiface Engine, over the network. Intiface knows how to speak to each toy.

::: warning Status
Not tried on real toys yet.
:::

## What you need

- Intiface Central or Intiface Engine, started, on this machine or another one of your network.
- If it runs on another machine, it must be set to accept connections from your network.
- No other program connected to it: Intiface accepts one client at a time.

## Add it

*Add a device* asks *Where is Intiface?*

| Field | |
| --- | --- |
| *Address* | `ws://127.0.0.1:12345` if it runs on the machine of Nexum+. Otherwise put the address of the other one in place of `127.0.0.1` |
| *Search for toys* | Looks for toys as soon as it is connected |

You then get a device named **Intiface** and one for each toy. Toys that you turn on later are added too. *Search for toys*, on the page of *Intiface*, looks for more.

## What you can drive

It depends on the toy.

| Output | Sensitivity | At a stop |
| --- | --- | --- |
| Vibration, rotation, spray | low | 0 |
| Oscillation | high | 0 |
| Constriction | high | 0. Rises from 0 to full in 3 seconds |
| Inflation, heat | **critical** | 0. Rises from 0 to full in 10 seconds |
| Position, stroke | high | Stays where it is |
| Light | none | 0 |

Values that are read: battery, signal, pressure, buttons, when the toy has them. An output of a type that Nexum+ does not know is left out.

## Good to know

- Nexum+ knows that Intiface received a command, not that the toy did: a stop is shown as *sent, not confirmed*.
- If the toy loses its link with Intiface, what it does depends on the toy.
- Two toys of the same model, without a name of their own in Intiface, may be swapped after a restart: check which is which.
- Removing one toy removes them all, since Intiface would announce it again.

## Messages

| Message | What to do |
| --- | --- |
| *This is not an address* | Write it as `ws://192.168.1.20:12345` |
| *This server is already added* | It is among your configurations |
| *This is not a Buttplug server* | Something else answers at this address. Check the port |
| *This version of Intiface is not supported* | Update Intiface |
