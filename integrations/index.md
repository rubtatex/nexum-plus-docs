# Official integrations

They come with the server. Enable the ones you need on the page [*Integrations*](/guide/devices).

| Integration | Drives | Through | Found by itself |
| --- | --- | --- | --- |
| [Buttplug (Intiface)](/integrations/buttplug) | Toys connected to Intiface | Network | yes, when Intiface announces itself |
| [DG-LAB Coyote](/integrations/dglab-coyote) | Coyote 2.0 and 3.0, e-stim | Bluetooth | yes |
| [E-Stim Systems 2B](/integrations/estim-2b) | E-stim box | Serial cable | no |
| [Erostek ET-312](/integrations/et312) | ET-312 and ET-312B, e-stim | Serial cable | no |
| [SlvCtrl+ components](/integrations/slvctrl-components) | Open-hardware components with their own board | USB | no |
| [ZC95](/integrations/zc95) | E-stim box | Serial port | no |
| [Voices](/integrations/voices) | Speech, on the audio output of the server | | no |
| [Virtual device](/integrations/virtual) | Nothing: it simulates | | no |

Those that are not found by themselves use a cable whose chip is in many other products. You choose the port.

::: warning Status
**None of these integrations has driven real hardware yet.** They were written from the documentation of the devices and tried against
simulated ones. Try the first time with the electrodes or the toy off the body, start low, and check that *Stop everything* works on your own device.
:::

Another device may have a [community integration](/guide/community), or you can [write one](/develop/).
