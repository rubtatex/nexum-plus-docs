# Screenshots of the documentation

Redoes every screenshot of `images/` (not `banner.png`, nor `network-name.png`, which needs a server that other machines reach) from an empty server filled with example content. Nothing leaves the machine, no hardware is searched and no sound is played.

    node scripts/screenshots/run.mjs --nexum ../nexum-plus --chromium <path of Chromium>

It needs Node 26, Nexum+ with its dependencies installed and its interface built, Chromium, and ports 8699 and 8712 free.
`--only dashboard,log` redoes some of them; the list is in `shots.mjs`, the example content in `demo.mjs`.
