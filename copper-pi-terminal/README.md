# Copper Pipe Pi Terminal — 3D model

An interactive Three.js reconstruction of the copper-plumbing-pipe
Raspberry Pi terminal, built by eye from photographs.

**The frame is the vacuum tank.** The soldered 1/2" copper pipe is not
just structure: it is sealed and holds the vacuum. The pump feeds it
through a brass tee let into the pipe, so the whole frame is the
reservoir.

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

## Renders

Stills rendered straight out of the model at 1600x1000, in `renders/`.

![Three-quarter view](renders/01-hero.png)
*`01-hero.png` — three-quarter, screen and bay together*

![Front](renders/02-front.png)
*`02-front.png` — front: the screen, with the rear frame's breadboard showing over the top*

![Top, into the bay](renders/03-top-bay.png)
*`03-top-bay.png` — looking down into the bay between the frames*

![Rear](renders/04-rear.png)
*`04-rear.png` — rear*

![Side](renders/05-side.png)
*`05-side.png` — side: breadboard stack, GPIO breakout, pump, and the copper hose running to the brass tee*

![Exploded](renders/06-exploded.png)
*`06-exploded.png` — exploded, layers pulled apart*

![Labelled](renders/07-labelled.png)
*`07-labelled.png` — labelled parts*

## Size

1 unit in the model = 1 mm.

| | |
|---|---|
| Width | **10 in** (254 mm) |
| Height | **6 in** (152 mm) |
| Depth | **5 in** (127 mm) |
| Pipe | 1/2 in copper, 15.9 mm OD |

All three come off a tape measure in the photos.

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

**Rear frame** — same frame, no monitor. It is closed by a solid
patinated copper backplate, and that plate carries the pump and the
electronics:

- **Vacuum pump** — white head, grey motor can, clamped by a copper strap
  to a white plastic mounting block. Chrome angled barb on the head.
- **Copper vacuum hose** — bent tube arcing up from the pump, across the
  plate, and into a **brass tee soldered into the right-hand vertical run
  of the frame**. That tee is how the pump charges the frame/tank. Its
  branch comes off the rail forward into the bay, clear of the backplate.
- **Breadboard stack** — three strips up the left-hand side, with a
  16-pin DIP chip on the top one.
- **GPIO breakout board** — dark PCB seated on the lower strip, pin legs
  down through the holes straddling the centre channel, gold pads on top
  and a header on one edge. The 40-way ribbon plugs into that header and
  runs over to the Pi's GPIO pins.
- **Bay jumpers** — coloured links from the breakout pads up to the
  breadboard strips, power rails linked down the stack, and a pair
  running across to the pump.
- Barrel jack at the lower left.

**Wiring** — 16-way ribbon from the GPIO header to the breadboard, eight
loose jumpers spanning the gap, and a power lead running out of the back.

## Accuracy

Hand-modelled from six photographs. Nothing here is measured. Proportions,
frame spacing and the height of the rear frame are read off the pictures.

Known guesses:

- exact pump dimensions
- the exact route of the copper vacuum hose
- where along the rail the brass tee actually sits
