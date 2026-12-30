# What it is

Nexum+ is a server with a web interface. It finds connected adult devices over USB, Bluetooth and the network, shows
them on dashboards, and drives them by hand or with automations. You use it from the browser of a phone, a tablet or
a computer on the same network.

It runs on your own machine. There is no account to create on the internet, and your data stays on the machine. The
server contacts GitHub to look for new versions of itself and of the community integrations you installed. It says
only `nexum-plus` and its version number, and the daily checks can be turned off.

## What it runs on

| | |
| --- | --- |
| System | Debian 12 or 13, or Raspberry Pi OS based on them, in **64-bit** |
| Raspberry Pi | 3, 4, 5 or Zero 2 W. Older ones cannot run it |
| PC | A 64-bit Intel or AMD processor (x64) |
| Free space | 500 MB for the program, 200 MB for the data, 100 MB for temporary files |

The installer also accepts other systems that use systemd and glibc 2.28 or later. It warns you first.

::: warning Status
Nexum+ was installed and updated on one Raspberry Pi 4 only, and no integration has driven a real device yet. The page of
each integration says so again where it matters.
:::

## What it does not do

**No access from outside your home.** Nexum+ is made for a local network. It uses plain HTTP: what goes through the
network is not encrypted, passwords and commands included. So:

- install it on a network where you trust everyone who can connect. On a shared or public network, someone else could
  read your password and drive your devices;
- do not open a port to it on your router, and do not put it on a machine that can be reached from the internet.

**It does not replace what a device needs to be safe.** Nexum+ stops devices as well as their protocol allows. It cannot stop
one that it cannot reach. [Safety](/guide/safety) says exactly what happens in each case.
