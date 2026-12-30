# Community integrations

Anyone can write an integration and publish it on GitHub. You install it from the page *Integrations*.

::: danger Its code runs with all the rights of the server
Nothing limits a community integration once it is enabled. It can read your data, drive every device and use the network. Install only
code from people you trust.
:::

::: info Status
The list of community integrations is empty: none has been published yet.
:::

## Listed or not

| Mark | Meaning |
| --- | --- |
| *Community* | It is in the list of the project. **It was accepted in the list, not audited** |
| *Not in the list* | Someone gave the address of its repository |

## Install one

You need the right *Install community integrations*, which only an administrator has at first.

- From the list: under *Available*, press *Install*.
- By address: in the menu next to the title, *Add by address*, then the GitHub repository as `owner/name`.

Nexum+ downloads it without running it, and shows what it is: version, repository, whether it is in the list, date, size, what it uses
(USB, Bluetooth, network), its cards, and the notes of its author. Look at the repository before you confirm. What is installed is
exactly what was shown.

Then enable it and add your devices, as for any other.

What the server checks: the file is the one GitHub announces, its content follows the rules of an integration, it holds no
compiled program, and it does not pretend to be an official integration. It does **not** check what the code does.

## Update

The server asks GitHub once a day whether what you installed has a newer version. *Daily check* in the menu turns this off, and *Check for updates* asks
at once. Nothing is installed by itself.

*Update* shows the new version first, as for an installation. Its devices stop during the change. If the new version does not work, the present one stays.

One previous version is kept: *Go back to version…* in the menu of the integration returns to it.

## Remove

*Remove* in the menu of the integration deletes its code. Its configuration is kept, and installing it again brings its devices back. To
forget them, check *Also forget its devices*.

If the integration that comes back is from another repository, the preview says so: it would receive the configuration of the former
one.
