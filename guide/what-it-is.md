# What it is

Nexum+ is a server with a web interface. It finds connected adult devices over USB, Bluetooth and the network, shows
them on dashboards, and drives them by hand or with automations. You use it from the browser of a phone, a tablet or
a computer on the same network.

::: warning In development
Nexum+ is still being developed and may have bugs. Before any real use, try everything with the device off the body:
each control, your limits, and **Stop everything**.
:::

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

## What it does not do

**No access from outside your home.** Nexum+ is made for a local network. It uses plain HTTP: what goes through the
network is not encrypted, passwords and commands included. So:

- install it on a network where you trust everyone who can connect. On a shared or public network, someone else could
  read your password and drive your devices;
- do not open a port to it on your router, and do not put it on a machine that can be reached from the internet.

**It does not replace what a device needs to be safe.** Nexum+ stops devices as well as their protocol allows. It cannot stop
one that it cannot reach. [Safety](/guide/safety) says exactly what happens in each case.

## Disclaimer

Nexum+ comes as it is, without any warranty, as its
[licence](https://github.com/rubtatex/nexum-plus/blob/main/COPYING.LESSER) says. You use it at your own risk and under your
own responsibility. Its authors and contributors cannot be held responsible for an injury, a damage or a loss caused by its
use or its misuse, or by a device it drives.

Follow what the maker of each device says about using it safely.
