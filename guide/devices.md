# Devices

Nexum+ reaches each kind of device through an **integration**. The official ones come with the server, and all of them are disabled until
you need them. The [overview](/integrations/) lists them.

![The list of devices, one of them unreachable](../images/devices.png)

## Add a device

Open *Settings*, then *Integrations*. You need the right *Manage integrations*, which only an administrator has at first.

![Adding a virtual device: its number of channels and whether it has a lock](../images/device-add.png){width=492}

**If the device is under *Detected***: press *Enable* if its integration is not enabled yet, then *Add*. Nexum+ looks around for as long as the page
is open. *Ignore* hides something you do not want to add; *Ignored* shows it again.

**If it is not**: find its integration under *Catalogue*, press *Enable*, then *Add a device*, and answer the questions. Several
integrations are never detected, because their cable looks like many others: you choose the port yourself.

A device has a page as soon as it is added, even while it is turned off.

### Its id

Each device gets an id from its name when it is added: *Coyote* becomes `coyote`, and the next one `coyote_2`. Automations and the API use this
id. It does not change when you rename the device. If you remove a device and add it again under the same name, it gets its id
back.

## The page of a device

It holds its controls and its values. If you may configure it, also:

- **Name**: *Rename* changes it everywhere.
- **Limits**: see [Safety](/guide/safety#limits).
- **Safety**: for some devices, the safe value and the sensitivity of each control.
- **General stop**: for a lock, [whether it opens](/guide/safety#locks).
- **Remove the device**.

If you may read the history, its curves are there too.

### Controls

- For an intensity, the number and the filled part of the bar are what the device has. While it rises, a line shows
  what was asked. The bar is dragged from where it is: touching it changes nothing.
- A control may be greyed out: *View only* (your role does not drive devices), *Not given to you* or *Too sensitive* (your account is
  [restricted](/guide/accounts#restrictions)).
- *Pattern playing* means that a pattern moves the value. *End* ends it and brings the control to its safe value.

## Unreachable devices

A device stays known when it is off or out of range. It is then *Unreachable*, and Nexum+ keeps trying to connect.

Under *Configured*, on the page *Integrations*, *Reload* starts the connection from the beginning. It first brings the devices of that configuration to
their safe values.

## Remove a device

On its page, press *Remove the device*. Some devices were added together, such as the toys of one Intiface: Nexum+ then
offers to remove all of them, since one alone would come back.

A removed device leaves its automations and dashboards as they are. They say what is missing, and work again if the device
comes back.

## Disable an integration

Its devices are brought to their safe values, then hidden. Their names, limits and ids are kept, and come back when you enable it again.
