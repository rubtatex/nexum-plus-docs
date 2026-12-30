# Coming from SlvCtrl+

Nexum+ is a separate project, rewritten from the start. It is not a new version of SlvCtrl+, and it takes nothing over from it.

- **Your old installation is left alone.** The installer of Nexum+ does not change or remove it.
- **Port 80 may be taken.** If SlvCtrl+ uses it, the installer says that the port is already used and asks for
  another one, such as 8080.
- **Devices are added again**, each through its [integration](/integrations/). The boards of SlvCtrl+ have
  one: [SlvCtrl+ components](/integrations/slvctrl-components).
- **Old automation scripts do not run.** Write them again, as [rules](/guide/rules) or as
  [scripts](/guide/scripts).

A serial port belongs to one program at a time, and a device often accepts one connection only. Stop SlvCtrl+ before you add a
device that it is using.
