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

Two **identical** upright soldered copper pipe frames standing in parallel.
The build is symmetrical: the rear frame is the same as the front one,
just open.

Each frame carries a **tee in the middle of its top rail and another in
the middle of its bottom rail**. The two frames are joined to each other
by a spine pipe running between the top tees and a second spine pipe
between the bottom tees.

**Front frame** — 7" touchscreen, bezel, driver board and FFC ribbon.
A Raspberry Pi 4 is bolted to the back of this panel on brass standoffs:
40-pin header, SoC, RAM, ethernet, USB3 stack, USB-C, micro-HDMI.

**Rear frame** — same frame, no monitor. This is the bay for the pump and
the electronics.

The **vacuum pump** is the white cylinder. The copper band round its
middle is its mounting strap, with bolt lugs, clamping it down to a brass
tab on the frame. Barbed hose ports on one end.

Also in this bay: breadboard upper left, a dark module upper right, and a
barrel jack.

**Wiring** — 16-way ribbon from the GPIO header to the breadboard, eight
loose jumpers spanning the gap, and a power lead running out of the back.

## Accuracy

Hand-modelled from six photographs. Nothing here is measured. Proportions,
frame spacing and the height of the rear frame are read off the pictures.

Known guesses:

- the dark module on the rear frame's right side — shape only, function unknown
- exact pump dimensions and where the strap bolts to the frame
- exact gap between the two frames
