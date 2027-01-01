# Sound

Some devices make sound, such as a [voice](/integrations/voices). You choose where each of them is heard.

## Outputs

| Output | What it is |
| --- | --- |
| *Server* | The sound outputs of the machine Nexum+ runs on: the jack or the HDMI of a Raspberry Pi, a USB sound card |
| *Browsers and apps* | A browser where someone turned sound on |
| *Integrations* | A speaker that an integration brings |

The outputs of the server need the program `aplay`: `sudo apt install alsa-utils`. Without it, none is listed.

**An output plays one sound at a time.** Several sounds can play at once, each on its own output. A sound that starts on an output
that is already playing takes its place there; where the former one plays elsewhere, it goes on.

Outputs are not kept in time with each other: the same sound on two of them may be heard twice, slightly apart.

## Hear sounds in a browser

Open the menu of your account and turn *Sound in this browser* on. The browser then appears in *Settings*, *Audio*, under
*Browsers and apps*, with its name. Change the name on the page *Account*.

- It is heard only while a page of Nexum+ is open in that browser.
- A browser may refuse to play before you click in the page: *Sound blocked by the browser* then appears. Press *Allow*.
- Each account has its own browsers: turning sound on under another account in the same browser makes another one.

## Choose where sounds are heard

**By default.** The [first visit](/guide/first-visit) asks for it. Afterwards it is in *Settings*, *Audio*, on the card *By default*, and
applies to every device that has no choice of its own. You need the right *Manage the system*. *Automatic* is the default output of the
server when it has one, otherwise all connected browsers and apps.

![The Audio settings: the default output, the output of each device, and every output known](../images/audio.png){width=560}

*Play a test sound* plays a short tone where you chose, and says which outputs did not play it.

**For one device.** In *Settings*, *Audio*, the card *Devices* lists every device that makes sound. The same choice is on the page of the
device, on the card *Sound*: *By default* or *Chosen outputs*. Tick one or several, or *All connected browsers and apps*. You need the right
*Configure the devices*.

A choice counts from the next sound on.

## When an output is missing

A sound is played on the outputs that are there. For each one that is not, the card of the device says so: *unavailable*,
*blocked by the browser* or *sound not played*.

*Forget*, in *Settings*, *Audio*, removes a browser that will not come back. It leaves every choice it was in; a choice left empty
goes back to the default.

## General stop

**Stop everything** ends every sound, on every output, and no sound starts until the stop is released, not even the test sound.

A speaker brought by an integration is told to stop and has one second to do it. What it does then is up to the speaker.
