# "From the drill to the car": owner's brief

Received 2026-12-21, while G4.5d was being built. The owner's text, unchanged below the line.
Reference for quality and interaction, not content: the owner's artifact "Simulated port x-ray", https://claude.ai/artifact/UqoAgVrpgV4YQwBbH1tvLX

Order of work: after the Field Lab's G5 (the owner asked for G4.5 and G5 to run without a stop). The brief's own "Show me" points stay: after the grey blockout, and after stops 1-3.

---

```text
VISUAL DIRECTION: "From the drill to the car"
An interactive 3D journey for Kerogenix, for petroleum engineering students.

REFERENCE
Use my "Simulated port x-ray" artifact as the reference for quality and
interaction: https://claude.ai/artifact/UqoAgVrpgV4YQwBbH1tvLX
Match its feel, not its content. No containers, no port copy.

THE IDEA
The user follows one parcel of oil from the reservoir rock to a car engine, in
one continuous world with no cuts between scenes. It glows orange, and
everything else stays quiet so the eye never loses it.

THE ROUTE (9 stops)
1. Reservoir: cutaway of source rock, porous reservoir rock and cap rock. Oil
   sits in the pores between grains, never in an underground lake.
2. Drilling: derrick, drill string, bit, mud going down the pipe and returning
   up the annulus with cuttings, then casing and cement.
3. Production: the rig has left. Oil enters through perforations, rises up the
   tubing and exits through the wellhead (Christmas tree).
4. Separation: a three-phase separator cut open, with gas on top, oil in the
   middle, water at the bottom.
5. Transport: pipeline with a pumping station, storage tanks, then a crude
   tanker at a loading terminal.
6. Refinery: desalter, furnace (about 350-370 °C), then the atmospheric
   distillation column in section, with trays, rising vapour and side draws.
7. Conversion and blending: the naphtha cut is hydrotreated, reformed to raise
   its octane, then blended into gasoline.
8. Distribution: product depot, road tanker, the station's underground tank,
   pump and nozzle.
9. Car: fuel tank, fuel line, injector, cylinder. End on the combustion stroke,
   then the car drives away.

At stop 6 the parcel splits. Show the other cuts leaving (LPG, kerosene, diesel,
residue), then keep following the gasoline path. Say clearly that only part of
each barrel becomes gasoline.

THREE VIEWS (segmented control, top left)
- Journey: the full route in normal light, slow automatic camera.
- Follow the oil: close camera on the parcel, one caption at a time.
- X-ray: ground, pipes, vessels and car body turn to dim glass. Only the oil
  path and the working internals stay lit.
Switching views is a smooth transition of about 0.6 s, never a reload.

LOOK
- Realistic scale-model world: accurate proportions, matte materials, soft sun,
  long shadows, light haze in the distance, filmic tone mapping.
- Desert coast landscape: pale sand, dusty rock, muted blue-green sea.
- The ground is sliced open along the route, so surface and subsurface are
  visible together.
- Muted, slightly desaturated environment. Saturation belongs to the oil.

COLOUR
- Followed oil: #FF7A24, label #FF8A3D
- Secondary callouts (water, "look here"): #8FD6FF
- Panels: rgba(6,24,33,.62), white text
- Distillation cuts: one amber-to-dark-brown ramp, lightest cut at the top,
  each cut also labelled by name.
- No rainbow or multicolour palettes anywhere. No neon, no purple gradients.
- Where Kerogenix already has type or interface tokens, use those.

CAMERA AND TIME
- Opens on a wide shot of the whole route, then descends into the reservoir.
- Eased, weighty movement with a slight orbit. Never a hard cut.
- Slow down when something is happening, speed through long transport.
- Drag to turn, right-drag to slide, scroll or pinch to zoom. Any manual input
  pauses the auto camera and shows an "Auto camera" button to return.

INTERFACE
- The 3D scene fills the screen. No cards or boxes covering it.
- Bottom left: one short sentence saying what is happening now, with the 9 stops
  below it as small dots: past filled, current orange, next outlined.
- Bottom edge: a thin timeline that can be scrubbed.
- Tags pinned to objects: "Your oil", "Goes here", "Cap rock", "Annulus".
- Clicking equipment opens a small note: what it does, one typical value with
  units, and a link to the matching Kerogenix lesson if one exists.

WORDING
Plain, short, present tense. Example: "The separator lets gas rise and water
sink. The oil leaves from the middle." Label it as a simplified model, not to
scale. Do not invent figures: every number needs a source or stays out.

TECHNICAL
- Real-time 3D (Three.js or raw WebGL), instanced repeated geometry, loaded
  only when the section is reached.
- Target 60 fps on a laptop and 30 fps on a mid-range phone. Lower the
  resolution automatically if frames drop.
- Show a still poster image while loading and if WebGL is unavailable.
- Respect prefers-reduced-motion: replace camera flights with 9 still views and
  next/previous buttons. Full keyboard control, visible focus, and all captions
  as real text.
- Phone: captions stay readable and controls never cover the followed oil.

BUILD ORDER
1. Grey blockout of the whole route with the camera path. Show me.
2. Stops 1-3 finished to final quality. Show me.
3. The remaining stops, then the x-ray view, then performance.

DONE WHEN
A first-year student can watch once without sound and name the 9 stops in order,
and a petroleum lecturer finds no technical error in the cutaways.
```
