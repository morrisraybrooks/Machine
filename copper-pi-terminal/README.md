# Copper Pipe Pi Terminal — 3D model

An interactive Three.js reconstruction of the copper-plumbing-pipe
Raspberry Pi terminal, built by eye from photographs.

**The frame is the vacuum tank.** The soldered 1/2" copper pipe is not
just structure: it is sealed and holds the vacuum. The pump feeds it
through a brass tee let into the pipe, so the whole frame is the
reservoir.

Run `python3 serve.py` in this folder, then open one of these. No build step,
no install. Opened as plain files the pages cannot load the cup or the models.

| Page | What it is |
|---|---|
| <http://127.0.0.1:8777/index.html> | The terminal, the cup and the set-up |
| <http://127.0.0.1:8777/fit.html> | The cup fit check |
| <http://127.0.0.1:8777/anatomy.html> | The anatomy model |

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

![Hero](renders/01-hero.png)

![Front](renders/02-front.png)

![Top, into the bay](renders/03-top-bay.png)

![Exploded](renders/06-exploded.png)

![Labelled](renders/07-labelled.png)

![I/O end plate](renders/08-io-end.png)

![Vacuum end plate](renders/09-vacuum-end.png)

![Machine and cup](renders/12-with-cup.png)

![The whole set-up](renders/13-scene.png)

![Foot end, leg supports](renders/14-foot-end.png)

![Covers shut](renders/10-covers-shut.png)

![Hatch open for the filters](renders/11-hatch-open.png)

The other renders above are shot with the covers hidden, so the bay can be
seen. Toggle them back on with the `Covers` button.


## What is on the back plate

One vertical copper plate in the rear frame. Bolted to it:

- **Experimenter board** with the GPIO breakout plugged into it — the breakout
  sits on the board, not on the plate
- **Three vacuum pressure sensors** on the experimenter board (outer chamber,
  tank, inner cylinder — MCP3008 channels 0, 1, 2), each with its port and line
- Vacuum pump lying across the plate, held by a copper band strap that bolts
  through two copper feet
- **Thin small-bore copper tube** with brass unions running to the brass tee
  in the frame — not hose

The **Raspberry Pi is not on the plate** — it bolts directly to the back of
the 7" touchscreen, on brass hex standoffs off the display board, and the
40-way ribbon runs from there back to the breakout on the plate.

The close-up photographs are taken with the machine held tilted back, which
makes the boards look like they are lying on a shelf. They are not: there is
one plate and it is vertical.

## End plates

There is one at each end of the bay.

### Left end — I/O panel

An aluminium plate closing the **left end** of the bay, between the two
frames. Every socket body sits inside the bay with only its opening at the
outer face, the way a real panel works.

| Port | Notes |
|---|---|
| **12 V barrel jack** | Power inlet, brass panel nut |
| **On/off switch** | Red rocker |
| **HDMI** | Full-size |
| **USB × 2** | Type-A, stacked pair |
| **Cat5 / RJ45** | Network |

Power and switch leads run off the back of the panel into the bay.

### Right end — vacuum inlets

Both ports sit **high on the plate, side by side**, and each carries a
printed label: a header reading `VACUUM IN`, with `CLITORAL` and `SHELL`
under their own barbs. High ports mean any liquid standing in a hose drains
back toward the cup instead of being drawn into the machine — the same
reasoning the cup's `PORTS.md` gives for keeping its own ports high on the
shell.

Two **bulkhead barbs** for the incoming vacuum lines: brass hex nut flush on
the plate, a ribbed barb outside to push the hose onto, and a plain stub
inside for the internal copper line.

| Port | From |
|---|---|
| Upper | **Clitoral chamber** |
| Lower | **Outer shell** |

**Both uprights on this end carry a brass tee**, one in the rear frame and
one in the front, let into the vertical run at the same height with solder
collars above and below. The plate is therefore inset at both ends of the bay
so it clears them, and each barb's internal copper line runs to the tee in
its own upright.

## Gynaecological exam couch — scenery

A Novak-style gynaecological exam couch behind the machine, drawn from a
photograph: horizontal three-section table, scissor lift, wheeled base with
foot bar, padded Goepel leg supports on swan-neck arms, and a stainless
waste bowl under the foot end. The `Exam chair` button shows or hides it.

The terminal and the cup **sit on the couch seat**. `machine` owns the spin,
so the placement lives on a parent group: setting its position or rotation
directly would be overwritten every frame. That parent matches the couch's
turn, so the terminal sits square on the pad instead of askew across it, and
all the view presets were raised 760 mm to follow.

### Leg supports

Not blocks. Each pad's cross-section is a crescent — rounded underside,
scooped top — swept along a curved path with `ExtrudeGeometry`, so the calf
sits down into a trough. On a swan-neck tube with a rail clamp, locking
lever, and a knuckle the trough pivots on.

One trap worth recording. `ExtrudeGeometry` with an `extrudePath` orients the
profile by the curve's Frenet frame, so the scoop kept coming out facing
sideways — the pads read as flat paddles aimed away from the couch. Rolling
the mesh afterwards only moved the problem around.

The fix was to stop fighting the frame: the trough is now a **straight**
extrusion along +Z, which leaves the profile on its own axes so the opening
is +Y by construction, then one `rotateY(-90°)` lays the length along X —
a rotation that leaves Y alone. The cradle faces up whatever else is done
to it.

They were also far too big. The swan neck reached 400 mm from the rail
clamp and the pad was 224 × 112 × 48 mm; now 264 mm and 172 × 76 × 33, with
the clamps moved forward to the foot end of the rails.

### Restraints

Toggleable with the **Restraints** button, on by default.

- **Leg.** Two cuffs over each cradle, with a buckle and tongue. After the
  trough's `rotateY`, its width runs along Z and its opening faces +Y, so a
  cuff arcs over it in the Y-Z plane.
- **Waist.** A belt across the hips, lying on the seat pad, with a centre
  buckle, a tail dropping over each pad edge and a D-ring anchor on the
  frame each side.

Both straps are built from flat segments stepped round an arc rather than
swept along a curve. Box placement is fully predictable, which after the
trough business is worth more than a perfectly smooth band.

A `Foot end` view preset was added, because that is the one angle where the
two supports can be checked against each other for symmetry. Every preset
now carries its own camera target instead of one special case.

**It is a prop.** Nothing on it is plumbed to the machine, and no dimension
comes from a real table — it is drawn to ordinary exam-table proportions,
seat about 660 mm off the floor and roughly 1.5 m overall. That is why it
towers over the terminal: the terminal is a 9-inch box.

Adding it exposed five faults in the scene that had nothing to do with the
couch, and they are fixed:

| Was | Now |
|---|---|
| Floor was a 1000-radius circle, so anything set back stood off its edge in the void | 2400 |
| Shadow camera stopped at 400, so nothing further back cast a shadow | 1500, far plane 4000 |
| `maxDistance` was 1600, so you could not pull back far enough to see a 1.9 m object | 4800 |
| `camera.far` was 5000, so the far half of the floor was **clipped away** — the couch looked like it was floating in the void | 14000 |
| Scenery was parented to `machine`, so it **orbited with the spin** and every render caught it at a different angle | parented to the scene; view presets also reset the spin |

A `Whole scene` view preset was added, framing the machine, the cup and the
chair together; the other presets still look at the terminal alone.

## The vacuum cup

The cup this machine drives, from
[VacuumCup_Design](https://github.com/morrisraybrooks/VacuumCup_Design).

**Loaded from the real STLs, not redrawn here.** `cup/Shell.stl`,
`cup/Cylinder.stl` and `cup/Chamber.stl` are copies of that repo's exports,
so what you see is the printed geometry, not my approximation of it. They are
already in millimetres and share one origin with each other, so they need no
scaling — only Z-up turned into Y-up for three.js.

| Button | What it does |
|---|---|
| `Cup` | Show or hide the cup and its two hoses |
| `Corona insert` | Swap the plain cylinder for the corona chamber |

### The two ports: chosen, but not in the STLs yet

The cup's own `PORTS.md` says plainly:

> Both vacuum zones need a port and a hose. **Neither is modelled.** … the
> shell and the inserts are sealed solids with no way to draw air out of
> either zone.

That is still true of the STLs. The ports in this model are drawn on top of
them, to show the layout that was chosen on 2026-12-31. The holes and bosses
still have to be added to the cup itself, in `VacuumCup_Design`.

![The chosen ports, corona insert fitted](renders/16-cup-ports.png)

The older renders at the top of this page still show the earlier port positions.

| | Clitoral port | Leg-zone port |
|---|---|---|
| Where | Top of the insert, on the axis it turns about | Shoulder of the arch, square to the roof |
| STL point (mm) | 0, 93, 70 on the cylinder; 0, 93, 84 on the chamber | −32, 84, 33.3 |
| Bore | 3 mm, straight through the 6 mm dome | 3 mm, straight through the 3.5 mm roof |
| Boss | 14 mm across, 4 mm tall | 14 mm across, 6.5 mm tall |
| Fitting | Female Luer, 1/4-28 thread | Same, in a different colour |

The clitoral port is on the insert's own axis, so turning the insert only
twists the hose. Each insert carries its own port, and `Corona insert` swaps
the port and hose along with the part. The fitting outlines are estimates.

**Fix these before printing.** All are measured from the STLs, except the leak,
which is a calculation:

- **The inserts cannot be fitted as rigid parts.** The shell bore is 25.7 mm;
  the insert has a 30 mm flare below it and a 27 mm collar above it.
- **The bore is not sealed.** There is about 0.13 mm of gap all round, which
  would leak an estimated 30 to 55 L/min against a pump rated 2.5 to 8 L/min.
- **There is no hand-operated vent or relief valve.** The cup's safety notes
  say it cannot go into service without them.

### Hose routing

`CLITORAL` on the end plate runs to the insert; `SHELL` runs to the arch.
Both hoses leave the cup along their ports and arch over to the machine with no
low point for liquid to pool in. Liquid short of the high point runs back to
the cup; anything past it is caught by the fluid traps.

The cup is stood well clear of the machine — about 167 mm — since in use it
is on the person, not on the bench, and the gap is what the hose run has to
cover.

## Covers

Top and bottom sheets, carried on the frame's own rails. Both are
**toggleable** in the model — the `Covers` button.

### The top is in two pieces

| Piece | Why |
|---|---|
| Fixed panel | Over the screen and the experimenter board. Nothing under it needs regular attention, so it stays shut. |
| **Hinged hatch** | Over the fluid traps and the PTFE filters. Three knuckles on a front-to-back hinge line **on the outer rail**, so it swings up and **out** over the side of the machine rather than inward over the fixed panel. Lift tab on the free inner edge, `FILTERS` printed on the lid. |

The hatch is the maintenance door: a pot to empty and a membrane to change
are the only jobs that come round often. The `Open hatch` button swings it.

### Bottom

One plain sheet with four clamp tabs, and cooling louvres under the pump —
the only part in the bay that gets warm.

### Not decided

- How the covers fasten to the rails. Clamp tabs are drawn, but the real
  fixing depends on what you can get round 1/2 in pipe.
- Whether the hatch needs a catch to stay shut, or a stay to hold it open.
  Opened out it is past vertical and would fall back without one.
- **The open lid overhangs the vacuum end plate**, so it passes over the two
  incoming hoses. Hinging it on the rear long edge instead would let it open
  over the back, where nothing is in the way.
- Material and thickness. Drawn as 2.5 mm sheet.

## Fluid traps — keeping body fluid out of the pump

The cup this machine drives ([VacuumCup_Design](https://github.com/morrisraybrooks/VacuumCup_Design))
drains most fluid down the open channel between its legs, and the tissue
under the cup and the cylinder produces little. The traps are there for
accidents: squirting, semen or other body fluid getting into the vacuum
lines while the machine runs. Liquid reaching a diaphragm pump wrecks it.

**Yes, there is a standard part for this.** The cup's own `PORTS.md` already
calls for it: *"inline hydrophobic filter or PTFE vented disk at both ports"*.
Two stages is the usual arrangement, and it is what medical suction canisters
use:

| Stage | Part | What it does |
|---|---|---|
| 1 | **Knockout pot** (fluid trap) | Clear pot. Liquid drops out by gravity. The outlet stand-pipe opens high, so liquid is never drawn over. A **float ball** rises and seals the outlet before the pot can overflow. |
| 2 | **Hydrophobic PTFE membrane** | Passes air freely and **self-seals the instant it is wetted** — the last line of defence if the float sticks. |

### One set per line, not one shared

This matters. `PORTS.md` is explicit that the cup's two zones must stay
separately plumbed:

> They must stay **separately plumbed** … the ports must not reconnect them.

A single shared pot would tie the leg zone and the clitoral zone together
through its headspace, defeating the two-part design and corrupting the
pressure reading. So there are **two pots and two filters**, one set per
incoming line.

### Mounted upright

A knockout pot only works with gravity, so both are strapped vertically to
the back plate. The rotary pulse valve moved to the bottom of the plate to
make room.

### Still to decide

- Pot volume. It has to hold the largest single burst that could get into a
  line, not a slow build-up. As drawn a pot is 26 mm across and 40 mm tall,
  about 21 ml brim-full, and the float ball takes up part of that.
- Whether the pots should be removable for emptying and cleaning without
  taking the machine apart. They almost certainly should be.
- A drain or level mark.

## The rotary pulse valve

The chopper-disc assembly in the bay is a **proposed placement**. It is design
only — nothing built, nothing measured — and it does not appear in any
photograph of the machine, so its position here is a guess at where it would
fit, not something observed. The `Pulse valve` button hides it.

Design, CAD and bench rig: <https://github.com/morrisraybrooks/rotary-pulse-valve>

It adds to the vacuum path rather than replacing anything:

    TANK -> SOL4 -> [chopper disc] -> cup plenum -> insert
                                          |
                                          +-> bleed orifice -> atmosphere
                                          +-> SOL5 -> atmosphere

Modelled from the design doc's starting geometry: Ø40 mm disc, 6 × Ø3 mm holes
on a 14 mm hole-circle radius, periphery seal, printed port plate and plenum,
an interchangeable bleed insert, three printed standoffs and a guard.

## Size

1 unit in the model = 1 mm.

| | |
|---|---|
| Width | **9 in** (230 mm) |
| Height | **5½ in** (138 mm) |
| Depth | **5 in** (127 mm) |
| Pipe | 1/2 in copper, 15.9 mm OD |
| Screen bezel | 194 × 110 mm (7 in module) |

Depth is off the tape measure. Width and height were tightened from the
tape's 10 × 6 in so the frame sits snug round the touchscreen, as it does on
the real machine.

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
