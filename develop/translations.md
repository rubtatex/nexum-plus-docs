# Translations

Write every text in English, in the code and in the manifest. A file per language says how to say each one: `translations/fr.json`, `translations/de.json`.

```json
{
  "Channel {letter}": "Canal {letter}",
  "Battery": "Batterie",
  "This is not an Acme box": "Ce n’est pas un boîtier Acme"
}
```

`{word}` stands for anything.

This covers names, groups, options, titles, labels, descriptions, texts of cards, errors, refusals and reasons to give up. A custom card uses
`context.translate`. A missing text stays in English. The name of a device is never translated, since the user may change it.

The codes of a `TransportError` are already translated.

`textsOf(manifest, descriptor, ...steps)` from `@nexumplus/sdk/testing` lists every text to translate. Compare it with your files in a test.
