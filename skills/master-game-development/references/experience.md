# Player experience and asset pipeline

Build a representative scene before bulk production. Define three visual pillars with observable rules, a focal hierarchy and a forbidden treatment for each. Capture gameplay at intended resolution, including motion, low settings, dense combat, menus and failure. Compare silhouette, value grouping, contrast, alignment and feedback timing. Revise in-engine.

## Select the matching visual workflow

- Pixel art uses a base resolution, consistent pixels per unit, integer scaling where possible, deliberate palette ramps, nearest sampling and pixel-aligned camera. Check tile seams, shimmer, sprite pivots and subpixel movement.
- Traditional 2D uses layered source art, consistent outlines, atlas padding, pivots, masks and parallax. Test transparent edges, mirrored poses, animation bounds and varied aspect ratios.
- Isometric and 2.5D use explicit world-to-screen transforms, foot anchors, occluder fading, depth sorting and consistent shadow projection. Test bridges, stacked floors, picking and navigation behind tall objects.
- Low-poly and stylized 3D prioritize silhouette, readable planes, shared materials and controlled light ramps. Test LOD popping and color separation in varied lighting.
- Realistic 3D uses calibrated scale, reference lighting, physically based material ranges, texel density, normal conventions, rig deformation and streaming budgets. Verify exposure transitions, skinning, reflections, shadow acne and temporal ghosting.
- Profile shaders and VFX on target GPUs. Bound variants, transparency, particles and screen coverage. Preserve gameplay telegraphs on low settings. Check flashes and reduced-motion variants.

Use available art tools for original concept exploration, Blender or equivalent for geometry, rigging and animation, and native importers for validation. Keep source files, derived assets and runtime imports traceable. Record asset ID, creator, source, license and commercial rights, attribution, dimensions, scale, rig, format, compression, budget, owner and status. Verify provenance before distribution. Replace or explicitly block unlicensed and provisional content.

## Characters, story and motion

Give each character a goal, contradiction, silhouette, movement signature and gameplay function. Map story beats to player decisions and world changes. Track quest prerequisites, mutually exclusive flags, failure paths, skip behavior and continuity. Test every ending and recovery path. Keep dialogue in keyed tables with speaker, context and localization notes.

Block poses first. Check weight transfer, contacts, arcs, anticipation, impact and follow-through. Define animation events, interruption windows, root motion ownership and transitions. Scrub hit timing against collision traces. Test foot sliding, weapon clipping, ragdoll recovery and reduced effects.

## UI, accessibility and audio

Map boot to play, pause, settings, failure, restart and exit. For each screen define focus order, back action, empty/error states and persistent settings. Test keyboard-only, gamepad and touch where supported. Combine shape, sound and text with color. Include scalable text, captions, contrast, remapping, hold/toggle alternatives, adjustable motion and difficulty assists. Exercise long translations, right-to-left layout, font fallback, plurals and locale formats. Use device screenshots and actual navigation traces.

Build an event cue sheet with trigger, priority, variation, cooldown, attenuation, subtitle and fallback. Use original or appropriately licensed music and effects. Use available audio generation or authoring tools consistent with project rights and workflow. Mix separate music, dialogue, effects and UI buses. Test ducking, looping seams, transitions, spatial cues, voice limits, mute persistence, mono, headphones and small speakers. Ensure critical information survives muted play.
