# Copper Pipe Pi Terminal — 3D model

An interactive Three.js reconstruction of the copper-plumbing-pipe
Raspberry Pi terminal, built by eye from photographs.

Open `index.html` in a browser. No build step, no install.

## Controls

- drag — rotate
- scroll — zoom
- right-drag — pan
- **Spin** — stop/start the turntable
- **Wiring** — show/hide the cables
- **Labels** — part names
- **Explode** — separate the layers
- **View** — cycles Front / Top / Rear / Side

## What is modelled

Two upright soldered copper pipe frames standing in parallel, joined by a
spine pipe with tee fittings at the top centre.

**Front frame** — 7" touchscreen, bezel, driver board and FFC ribbon.
A Raspberry Pi 4 is bolted to the back of this panel on brass standoffs:
40-pin header, SoC, RAM, ethernet, USB3 stack, USB-C, micro-HDMI.

**Rear frame** — smaller, riding higher. Breadboard on the left, a dark
module on the right, brass pipe-strap and screw, a white cylinder with a
copper band, and a barrel jack.

**Wiring** — 16-way ribbon from the GPIO header to the breadboard, eight
loose jumpers spanning the gap, and a power lead running out of the back.

## Accuracy

Hand-modelled from six photographs. Nothing here is measured. Proportions,
frame spacing and the height of the rear frame are read off the pictures.

Known guesses:

- the dark module on the rear frame's right side — shape only, function unknown
- the white copper-banded cylinder — shape only
- exact gap between the two frames
