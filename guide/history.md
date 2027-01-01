# Log and history

Nexum+ records two things from the installation on:

- the **log**: commands sent to devices and the life of automations, line by line;
- the **history**: the values of devices over time, as curves.

At first only administrators can read them. The right *Read the log and the history* can be given to another role. **Whoever has it reads
everything**, for all accounts and all devices.

## The log

![The log: who did what, with a command that was limited and another that was refused](../images/log.png){width=600}

On the page *Log*, each line says who, which device, what, and when. It holds:

- commands, with the account, the access token or the automation behind each. Commands that follow each other within 5 seconds, from the same author on the same control, make one line of a minute
  at most;
- commands that were refused, and why;
- automations: started and by what, ended and how, a control taken back by hand.

It does not hold sign-ins, changes to accounts, or devices that come and go. A general stop has no line of its own: it shows through the automations
it ended and the commands it refused.

*Filters* choose a device, a person, a token, an automation, a result or a period.

## The history

The curves of a device are at the bottom of its page: the last hour, 24 hours, 7 days or 30 days. They hold the numbers it measures, and
the value of its intensities, positions, settings and switches.

![The curve of a channel over the last 24 hours](../images/history.png)

A point covers 10 seconds. After two days, 5 minutes.

**A gap is not a fault.** Some devices only tell a value when they are asked. Nexum+ asks only while someone looks at the device or an automation needs
the value, to spare its battery. There is also a gap while the device was unreachable.

## Settings

They are in *Settings*, on the page *System*, under *Log and history*.

- **Recording** turns both off and on.
- **Kept for**: 1, 7, 14, 30, 90, 180 or 365 days. 30 at first.
- **Erase**, in the menu: everything, what is before a date, or what is about a device. What is erased is overwritten in the
  file and cannot come back.

The file takes 200 MB at most. Beyond that, the oldest goes first, even if it is younger than the number of days chosen.

To spare the SD card, lines are written every 10 seconds and curves every 5 minutes. A power cut loses what was not
written yet.

If you remove a device, its curves are erased. Its lines stay until they are too old.
