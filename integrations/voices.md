# Voices

Says texts on the audio output of the server. An [automation](/guide/automations) can use it to speak.

::: warning Status
Not tried on a Raspberry Pi yet.
:::

## What you need

Nexum+ on Linux, with a speaker, and one of these speech engines. **Nexum+ does not install them.**

| Engine | Sound | Needs |
| --- | --- | --- |
| Piper | Natural | The program `piper`, and a voice: a file `.onnx` with its `.onnx.json` next to it |
| eSpeak NG | Robotic, light | `sudo apt install espeak-ng` |

The program `aplay` is needed too: `sudo apt install alsa-utils`.

Put Piper and its voices where the service can read them, such as `/opt/piper`. **It cannot read `/home`.**

## Add it

It is not detected. Enable *Voices* and press *Add a device*.

1. Choose a name, the engine and the audio output.
2. For Piper, give the path of the program and of the voice. For eSpeak NG, choose the language.

Add one device per voice.

## Controls

| Control | |
| --- | --- |
| *Text to say* | Up to 500 characters. A new text replaces the one being said |
| *Stop speaking* | |
| *Volume* | 0 to 100 |
| *Speed* | 50 to 200 % |

A general stop ends the text. A text is cut after 2 minutes. In an automation:

```yaml
actions:
  - set: voice.speech
    to: Get ready
```

`voice` is the id of the device, which comes from the name you gave.

## Messages

| Message | What to do |
| --- | --- |
| *aplay was not found on the server* | `sudo apt install alsa-utils` |
| *espeak-ng was not found on the server* | `sudo apt install espeak-ng` |
| *The program must be named piper* | Give the path of the file `piper` or `piper-tts` itself |
| *Piper was not found at this path*, *The voice was not found at this path* | Check the path, and that it is not under `/home` |
| *The .onnx.json file of the voice is missing or unreadable* | Put it next to the `.onnx` file, with the same name |
| *The engine could not speak with this voice* | The voice does not suit this version of Piper, or a file is damaged |
