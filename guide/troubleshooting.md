# Troubleshooting

When something is not clear, look at the journal first:

```sh
sudo journalctl -u nexum-plus -n 50
```

## Installing

| Message | What to do |
| --- | --- |
| *This has to run as root* | Put `sudo` in front of `bash`, as in the [command](/guide/install#run-the-installer) |
| *This is a 32-bit system, and Nexum+ needs a 64-bit one* | Write *Raspberry Pi OS (64-bit)* to the card with Raspberry Pi Imager |
| *Port 80 is already used by…* | Give another port, such as 8080, or stop the program it names |
| *Not enough room in…* | Free some space. The message says how much is needed |
| *Could not read the list of files of the latest version* | Check the internet connection of the machine |
| *The file received is not the one that was published* | Run the command again. If it happens each time, tell the project |
| *Version X cannot follow Y directly* | Install the version it names first, with `--version` |
| *Nexum+ does not answer after 240 seconds* | It may still be starting. Read the journal |

## Opening the interface

**The page does not open.** Check that the service runs with `systemctl status nexum-plus`. Use the address of the machine, with its port if it is not 80,
and `http://`, not `https://`.

**`http://nexum.local` does not open, but the IP address does.** Look at *Settings*, *System*, [*Name on the network*](/guide/settings#name-on-the-network):
the server may be `nexum-2.local` because another one has the name, or the name may be off. Some networks do not pass these names
from one device to another, such as a guest Wi-Fi: use the IP address there. The name of the machine itself, such as
`raspberrypi.local`, needs `avahi-daemon` on the machine. For any other name, the server answers `unknown_host` until you
[allow it](/guide/settings#other-names).

**Too many attempts.** Wait 5 minutes before you sign in again.

## Devices

| Message | Meaning |
| --- | --- |
| *This port is already in use* | Another configuration or another program holds it |
| *This port is no longer there* | The cable was unplugged |
| *Access to this port or adapter is denied* | The system refuses it. The installer gives the service the right to use serial ports and Bluetooth. If you run Nexum+ in another way, its user must be in the group `dialout` |
| *No Bluetooth adapter available* | There is none, or it is turned off |
| *Another connection already uses this device* | It is already added in Nexum+ |
| *Out of reach* | It was not seen, or refused the connection. Turn it on, bring it closer, and disconnect it from any phone application |
| *The device did not answer* | It is not the right one, or it is not ready. Turn it off and on |
| *No free serial port* | No cable is seen, or each port is taken |

**A value cannot go above a number.** A [limit](/guide/safety#limits) applies. The text under the control says whether it comes from the device, your account or a token.

**Everything is refused with *Everything is stopped*.** A [general stop](/guide/safety#the-general-stop) is active. Someone with the right must release it.

**A device *cannot be removed alone*.** It was added with others. Remove its configuration in *Integrations*.

## Updating

| Message | Meaning |
| --- | --- |
| *Devices are in use* | [Something is being driven](/guide/updates#not-while-a-device-is-being-driven). The list says what |
| *Installed by hand* | Nexum+ was not installed with the installer, so it cannot update itself |
| *To be installed with the installer* | This version needs it. Run the [installation command](/guide/updates#update-with-the-installer) again |
| *Nothing for this machine* | This version has no file for your processor |
| *Release incomplete* | Files are missing on GitHub. Try again later |
| *An integration is being changed* | Wait until it ends |
| *Version … did not start*, *did not answer in time* | The previous version is back, with its data. *Details* may say more |

## Automations

| Message | Meaning |
| --- | --- |
| *Has errors* | Open it: each problem is shown with its line |
| *Owner unavailable* | The account or token it [acts for](/guide/automations#with-whose-rights) is gone, disabled or expired. Save it again to take it over |
| *Not open to your role* | Its settings do not let your role start it |
| *Critical control without confirmation* | See [critical controls](/guide/rules#critical-controls) |
| *The script loops without waiting* | Add an `await wait(…)` in the loop |

## Community integrations

| Message | Meaning |
| --- | --- |
| *GitHub asks to wait* | Too many requests from your address. Try again after the time shown |
| *GitHub is not answering* | Check the internet connection. What is installed goes on working |
| *Repository not found, or private* | Check the address, written as `owner/name` |
| *Its latest release holds no integration* | Its author has not published it in the [expected form](/develop/publishing) |
| *Written for another version of Nexum+* | It needs another version of the integration, or of Nexum+ |
| *The new version does not work. The present one stays* | Tell its author |

## Log and history

| Message | What happens |
| --- | --- |
| *Damaged file*, *File of a later version of Nexum+* | Recording has stopped. *Erase everything* in *System* makes a new file |
| *Storage full*, *File not writable*, *File unavailable* | The server tries again each minute |
