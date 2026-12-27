# Changelog

## 3.4.6 - 2026-12-27

### Changed

- Actor sheets: the Tokener and Create token buttons moved from the portrait to the sheet's title bar, so they no longer cover the art or clash with other modules' portrait buttons. Narrow sheets show them as icons; sheets built on Foundry's newer window style list them in the title bar menu.

## 3.4.5 - 2026-12-27

### Changed

- Actor sheets: the Tokener buttons moved to the bottom-left of the portrait and show only while you hover it, so they no longer cover the art. Touch screens always show them. (#6)

## 3.4.4 - 2026-12-16

### Changed

- Token Creator: saving art with breakout room no longer scales the token up or turns off PF2e's scale lock (autoscale); the system sets the token scale. More breakout room now makes the frame smaller on the grid. Applying new art to a token an earlier version saved this way turns autoscale back on.

## 3.4.3 - 2026-12-14

### Performance

- **Typing in the picker search** waits until you stop typing before searching, instead of searching the whole art index on every key.
- **The token creator's preview** draws at most once per frame while you move the pointer.
- **Applying art to several tokens** goes out as one update per scene.
- **Less memory held.** Model previews free their files once built, and an unused canvas hook is gone.

## 3.4.2 - 2026-12-04

### Changed

- Player access: when the GM turns on **Allow player-owned token access**, players also get the Tokener buttons on the image of sheets for actors they own, and can apply art to that actor's token, its default token and its portrait. The actor directory shortcut stays GM-only.

## 3.4.1 - 2026-12-03

### Changed

- Token picker: clicking art chooses it and shows it in a bar under the results, with a bigger preview (click it to open the full preview), the scale sliders and one **Apply to token** button. The arrow next to it lists the other places to apply (actor, portrait, token and actor), and the button remembers your last choice. Double-click a card, or press Enter twice, to apply straight away; Esc closes the bar. Cards no longer expand inside the grid.
- Token picker: **Create token** and **Revert last** now sit at the top of the sidebar. The thumbnail size slider, the image count and Rescan moved to a header above the results.

## 3.4.0 - 2026-12-03

### Added

- Token Creator: undo and redo (Ctrl+Z / Ctrl+Shift+Z and the toolbar buttons) now cover layer edits: adding, removing, reordering, showing or hiding layers, slider drags, blend mode and opacity, moving or resizing an image layer on the preview, and pop-out mask strokes. A whole slider drag undoes in one step.
- Token Creator: a small note at the bottom of the preview says when you are painting a layer's pop-out, moving the background, or moving a layer. Click **Done** or press Esc to leave that mode.

- Token Creator: layers can be **renamed**: click the name above the active layer's settings (or double-click its row) and type; Enter keeps it, Esc goes back. The list shows the name with the layer type underneath.
- Token Creator: **Duplicate layer** puts a copy just above the active layer, named "… copy".
- Token Creator: **Lock layer** keeps a layer as it is: its settings, blend and opacity are greyed out, it cannot be moved or resized on the preview, its mask cannot be painted, it cannot be removed, and Variants leave it alone. A locked layer can still be shown, hidden, reordered and copied; the row shows a small lock.
- Token Creator: a **Hardness** slider for the pop-out brush (the creature's and an image layer's): lower values give a soft edge, so what pops out fades into the art instead of ending on a hard line. It shows under Brush size while that brush is in use.
- Token Creator: **Show mask** (the eye on the toolbar, or M) keeps the pop-out overlay up on the Frame and Layers panels without a brush in hand, for the creature and for the active pop-out picture.
- Token Creator: the arrow keys nudge the active picture layer on the Layers panel, ten times further with Shift. A held key undoes in one step.

### Changed

- Token Creator: the layer list now shows the whole token as one stack, with **Frame** and **Creature** as fixed rows. Where a layer sits says where it draws: drag runes or a picture above the Frame row to put them on the frame, or below the Creature to put them behind it. The "Place" choice is gone; a picture behind the creature has a **Pop out over the frame** checkbox instead. Creature effects (shadow, outline, tint) sit under the Creature row, the up and down buttons step across the frame where a layer can go, and a drop only shows where the layer can draw. Click Frame or Creature to open their settings.
- Token Creator: painting what pops out works the same way for the creature and for image layers. The Creature row shows its pop-out mask as a thumbnail, like a pop-out image layer does; click either thumbnail to paint that mask, and click it again, press **Done** or press Esc to stop. The note on the preview says which one you are painting, and the brush uses the same gestures for both: left paints, right click or Alt erases, Shift paints.
- Token Creator: the toolbar over the preview only shows the open panel's tools. Move and undo are always there; the cut-out brush and fill sit with Remove background (and Top-down), the pop-out brush with Frame and Layers, pins and effect regions with Animate, and the background move with Image and Frame. Switching panels puts down a tool the new panel does not have, and a tool's shortcut (B, Q, P...) opens its panel.
- Token Creator: one **save** button replaces the row of five. It saves to the token by default; the arrow beside it lists every choice (token, actor, portrait, token and actor, or the file only) with what each one changes, and the one you pick becomes the main button from then on.
- Token Creator: layer **Variants** moved from under the preview into the Layers panel, between the active layer's settings and the presets, so rolling looks happens next to the layers they change.
- Token Creator: the Image panel leads with **Browse files**, with Upload and the two portrait sources beside each other under it. "Use portrait" is now **Actor portrait** (loads the actor's portrait file) and "From portrait" is **Edited portrait** (uses the portrait you edited here), and **Open project** sits apart at the bottom.
- Token Creator: the Animate panel is split into four headed groups: **Motion** (Auto animate, the motion presets, playback and loop length), **Timeline** (play, keyframes, easing and rotation), **Selected pin** (regions and lock) and **Effects**. The Effects heading now uses the same font as the rest of the panel.
- Token Creator: the long hints in Frame and Top-down (painted ring picture, dynamic ring, pop-out mask, top-down token, Repaint) are now one short line each; hover the hint or its info icon for the full explanation.
- Token Creator: hovering an icon on the panel rail (or reaching it with Tab) shows the panel's name beside it straight away, instead of after the tooltip delay.
- Token Creator: the **Add layer** menu groups its nine layer types under Backgrounds, Magic and light, and Creature effects, with a one-line description under each.
- Token Creator: the slider under the preview that sizes the art is now called **Art size**, so it is not mixed up with the preview zoom, and **Brush size** only shows while a brush is in use.

### Fixed

- Token Creator: Brush size stays visible while painting an image layer's pop-out mask.
- Token Creator: the animation loop position no longer shows "NaN%" before the first frame.

## 3.3.0 - 2026-12-02

### Added

- Token Creator: procedural **Layers**. Stack auras, patterns (hexes, scales, stars, stripes, stone, dots), rune circles (behind the creature or on the frame), sparkles, a vignette, and creature effects (shadow, outline, tint). Every layer is drawn by code from a seed, so the same settings always give the same token and the dice button gives a new look. Show, hide, reorder and tune each layer; layers are saved with the token's project and work with painted, custom and dynamic rings.
- Token Creator: **Variants** roll six versions of the current layers with new seeds and colours (or six made-up sets when there are none) and show them as thumbnails; click one to use it. The dice next to "Add layer" makes up a whole new set.
- Token Creator: save layer stacks as named **Presets** and apply them to any token.
- Token Creator: the Layers panel works like Photoshop's. Each row shows a thumbnail of the layer (and of its pop-out mask); click a row to make it the active layer, drag rows to reorder. The active layer's **blend mode** (Multiply, Screen, Overlay, Soft light and more) and opacity sit above the list, and its settings below it. Image layers move and resize right on the preview: drag the picture, or drag a corner handle.
- Token Creator: **Image** layers put a picture of your choice (an emblem, scenery, an effect) behind the creature or on the frame, with strength, size and position. Variants leave image layers as you placed them. Set an image layer to **Pop out** and the part of it above the frame opening breaks out over the frame, like the creature's own pop-out, while staying under the creature. **Paint what pops out** then lets the brush pick exactly which parts break out (right click or Alt erases), anywhere around the frame; the painted mask moves and scales with the picture and is kept with the layer, its presets and the project.

### Changed

- Token Creator redesign: an icon rail beside the preview now shows one panel at a time (Image, Remove background, Frame, Layers, Animate, and Portrait or Top-down on their tabs) instead of one long scroll of every option. Rarely needed Frame settings (ring effects, breakout room, the pop-out shadow) are folded under "More options", the output size sits next to the save buttons, and layer variants show under the preview. Each layer is one line; click it to open its settings. The window has a flatter, quieter look: no boxed cards, thin dividers between the columns, choices as pills, thin sliders, and one blue accent.

## 3.2.6 - 2026-11-29

### Fixed

- Custom folders now include art in sub-folders. Foundry lists one folder at a time, so a custom source pointing at a parent folder (for example `assets/tokens/Creature Top-Downs` with one sub-folder per creature type) found no images. Tokener now walks the sub-folders itself, for custom folders, the custom folder browser's image preview, and module art folders.

## 3.2.5 - 2026-11-29

### Fixed

- Token Creator: playing an animation in the preview now draws at the saved animation's 30 fps instead of the screen's refresh rate, so Foundry no longer drops frames while it plays (e.g. 165 to 80 fps).
- Token Creator: a Sequencer animation that fails to load is no longer reloaded on every preview frame.

## 3.2.4 - 2026-11-27

### Fixed

- Saving from the Token Creator when it was opened with the "Create token image" button on a character sheet no longer ends in "Failed to save the token": the art was applied, then an error followed because no Tokener picker window was open. The creator now finishes the save normally.

## 3.2.3 - 2026-11-24

### Fixed

- Opening Tokener or the Token Creator from a character sheet that was opened by double-clicking a token on the canvas now works on that token: the Token and Both buttons are there, as from the Token HUD. Before, only Actor and Portrait were offered, and for an unlinked token Actor changed nothing visible on the scene. Sheets opened from the Actors tab still offer Actor and Portrait only.

## 3.2.2 - 2026-11-23

### Fixed

- Tokener no longer floods The Forge with file requests and warnings. Building the art list looked in up to four guessed folders (tokens, assets/tokens, ...) in every installed module, and on The Forge each look is a request that fails with a warning when the folder is not there. A module's folders are now read once and only the ones that exist are opened: one request for a module without art instead of four, and none for missing folders.
- On The Forge the art list is no longer built in the background when the world loads; it is built the first time the picker is opened and reused after that. A world where Tokener is never opened makes no file requests.

## 3.2.1 - 2026-11-22

### Fixed

- Custom ring and background images stored on The Forge or S3 load: their full web address was treated as a local path, so choosing one said "Could not load". The same fix covers opening Token Creator projects and previewing the dynamic ring from such storage.

## 3.2.0 - 2026-11-22

### Added

- Custom ring remembers the last 8 ring images you chose and shows them as thumbnails under the chooser; click one to use it again. A ring whose file is gone drops off the list.
- The background image can be framed: the picture tool above the preview drags it and zooms it with the scroll wheel, a Background zoom slider sits under it, and a reset button centres and fits it again. Zoomed out, it no longer has to fill the whole opening. While it is being moved or zoomed the creature fades in the preview, so the background can be seen; the saved token is not affected.
- Background image works with the Dynamic ring frame style too: it is saved into the token inside the ring's opening and covers Foundry's own ring background, so the ring's Background colour no longer shows there. The ring, its colour and its effects are still Foundry's.

### Changed

- The Frame card asks one question, "Inside the frame": Nothing, Colour, Image or Original. It replaces "Fill background", "Background image" and "Original background inside the frame", which could be on together. Tokens and projects saved before open with the matching choice. Original no longer needs Pop out of frame.
- The ring and background images show a thumbnail next to their file name.
- The Background card is named "Remove background", which is what it does.
- A custom ring's see-through middle (glass, a shine) is drawn behind the creature instead of over it, so the creature is no longer tinted by it. Only the ring's band covers the art. Tick "Ring's shine over the creature" for the old look.

## 3.1.0 - 2026-11-22

### Added

- Custom ring: a third frame style in the Token Creator next to Painted border and Dynamic ring. Choose any ring picture with a see-through middle and it becomes the token's frame, saved into the token image. Its opening is measured from the picture, so the art fills it and popped-out parts, breakout room and Auto compose work as with a painted border.
- Background image: painted-border and custom-ring tokens can show a picture behind the creature inside the frame, cropped to fill the opening. It shows where the creature's own background has been removed.
- Pick the creature has Click, Wand and Brush tools. Click selects the whole creature clicked, the wand just the part clicked (a wing, the rock), and the brush paints the selection. Right-click or Alt removes with any of them, so a rock under a dragon can be taken out. Only the selection goes to the generator; the rest of its box is left white. The selection is filled and outlined so its shape shows.

### Fixed

- Pick the creature on the Top-down tab works before any top-down token is made: clicking the creature in the picture did nothing until the tab had an image of its own. Pick and Auto now say "Choose an image first." instead of doing nothing when there is no image.
- Top-down tokens keep fire breath and other coloured effects touching the creature, which the background removal took for background. Grey shadows are still removed.
- Picking a creature outlines the whole creature, not the part clicked: clicking a dragon's head picked only the head.

## 3.0.3 - 2026-11-02

### Changed

- A token showing a top-down look draws over other tokens at the same elevation, as a creature seen from above covers those beneath it. Tokens higher up still draw over it. It stays solid over tokens you control, instead of Foundry fading a see-through circle around them.

### Fixed

- PF2e chat cards now show an animated token's still: in 3.0.2 it was swapped in before PF2e added its portrait, so the portrait still showed. The still is the creature itself, without its ring, frame or ring cut, trimmed to fill the chat portrait, and without the ring enlargement and faded edges PF2e gives ring tokens. Re-save animated tokens saved with 3.0.2 to get the frameless still.

## 3.0.2 - 2026-11-02

### Fixed

- PF2e chat cards show an animated token as its still token instead of the actor portrait. PF2e only shows images there, so the Token Creator now saves a still frame next to each animated token and top-down look. Re-save older animated tokens to get one.

## 3.0.1 - 2026-11-02

### Fixed

- Switching an animated token back to its regular look from the Token HUD no longer fails with "ring: subject: texture: does not have a valid file extension".
- Switching between the regular look (with its dynamic ring) and a top-down look redraws the token, so the top-down look no longer shows far too large until the scene is reloaded.

## 3.0.0 - 2026-11-02

### Added

- AI models downloaded for the Token Creator (background removal, click-to-select, the image describer) are kept on disk in the browser's private storage, which also holds the describer's gigabyte-sized file that Cache Storage refused, so they no longer download again each session.
- AI top-down tokens (experimental, off by default; turn on "AI top-down tokens" in the module settings). The Token Creator gets a Top-down tab next to Token and Portrait. It redraws the portrait image as seen from directly above, without shadows, using the creature's name, kind and size from any supported system, and offers three versions to pick from. It faces front for people and other humanoids (face and chest seen from above) and is seen from behind for beasts, birds and dragons, which front squashed; a switch changes it. Before generating, the portrait is cropped to its main creature (background kept), so scenes and tall banner art reach the model as one large figure. Each top-down token is framed so the creature fills the square the same way. Troops, swarms and hordes are drawn as one group token instead of being merged into a single figure. A top-down token has no painted border or dynamic ring, and its background is removed after generating with RMBG-1.4 (non-commercial license) and a mask clean-up, which cut the test images cleanest. Saving makes both tokens and gives the token both looks, showing the one whose tab is open. It runs on your graphics card through WebGPU (about 8 GB of graphics memory recommended). The model (FLUX.2 [klein] 4B, Apache-2.0, ~5.7 GB) downloads on first use and is kept in the browser's storage when there is room.
- The Top-down tab has an optional "Image shows" field: a few words saying what the picture shows (for example "a giant spider with a goblin on its back"), which keeps unusual creatures from turning into a generic figure. The picture is always what gets redrawn; the words only help the AI read it. It starts with the actor's own description when its text says what the creature looks like (Daggerheart adversaries, and PF2e/SF2e creatures whose notes describe them). Left empty, the creature is described from the image (Qwen3-VL 2B, Apache-2.0, ~1.4 GB, on first use, then kept on disk); the eye button does the same on request. You can always edit it before generating.
- High detail draws top-down tokens at 640 px instead of 512 (finer hair, scales and gear, about twice as slow). It is on by default for Large and bigger creatures, whose tokens stretch over several squares. Larger sizes cannot run in a browser (WebGPU's 2 GB buffer limit).
- Tokens showing a top-down look turn to face where they move (world setting, on by default; tokens with locked rotation are left alone). Top-down looks keep their own rotation; switching back to the regular look (or applying regular art) resets the token to unturned. It turns along the last step of the move. A look that walks backwards (saved before its facing was recorded, or drawn the other way) is turned around by right-clicking its thumbnail in the Token HUD; the actor's default token is fixed too, so tokens placed later face the right way.
- Generated top-down tokens are kept in the browser per actor and portrait image: closing and reopening the Token Creator, or reloading, brings back every stance with its versions, pick and framing, without generating again.
- Lock pins: a locked pin never moves, and with a painted region it holds that whole part still (a body while the wings flap), whatever the other pins and effects do. Locked pins are grey diamonds.
- Auto animate reads top-down tokens as seen from above: the middle of the body is locked, the head (the end the token faces) nods, the tail sways and the wings beat in and out. It used to read them as an upright figure, bobbing the tail and pinning the head as if it were feet.
- Top-down tokens animate: the Animate tools (pins, presets, Auto animate, effects) work on the Top-down tab, with a separate animation for each stance, and a moving top-down look is saved as a WebM like an animated token, without a frame.
- Pick the creature on the Top-down tab: the preview shows the picture, and clicking the creature outlines it (Segment Anything) so only it goes to the generator, for busy scenes and group art the automatic crop gets wrong. Shift-click adds more of it; Auto goes back to the automatic crop.
- Repaint brush on the Top-down tab: paint over part of a top-down token, describe the change ("a second, smaller pair of wings"), and only the painted area is redrawn, in three versions next to the one it came from. Everything outside the brush stays exactly as it was. For a new part, paint from the body outwards; the model follows what to draw better than how many ("four wings" over the existing pair did not work in testing).
- Top-down tokens come in stances: As in picture, Attacking, Casting, Sneaking, and Custom, where you describe the pose yourself. Each stance keeps its own three versions and pick, and saving keeps every stance made (a dot marks them).
- Tokens with more than one look (regular, top-down, stances) get a second Token HUD button that opens a strip of thumbnails; picking one switches the token, and every other selected token that has that look. Applying a top-down token keeps the art it replaced as the regular look, and new tokens of an actor that got top-down tokens carry every look.

## 2.3.4 - 2026-10-30

### Changed

- The motion preset that made the selected pin's motion (Bob, Breathe, Flap...) is highlighted, including the ones Auto animate picked. Editing that pin's keyframes by hand makes the motion its own and clears the highlight.
- **Auto animate** and the motion presets (Hover, Breathe, Bob...) switch to the pin tool, so the pins they just moved are visible and ready to adjust.
- **Breakout room** goes up to 150%, so breath, rays and other effects set free have space past the frame. Changing it now shrinks or grows the art with the frame, so the composition stays the same and only the space around it changes.

### Added

- **Animation (JB2A / Sequencer)** effect in the Animate card, offered when Sequencer is active: pick any animation from your own Sequencer database (JB2A and any other module that registers effects there) with a search and a looping preview, and it plays in the animated token. It follows a pin (fire breath from a moving head, flames on a swaying sword) or sits on the token centre, with its size, angle, shift and opacity; breath, cones and rays start at the pin, others are centred on it. It can stay inside the frame or reach past it into the breakout room, and it is baked into the saved WebM. The picker browses your catalog by category as a grid of thumbnails that play on hover, with a search and a large preview. Pins are numbered on the canvas to match the **Follows** list, and while an animation is selected the pin it follows is ringed. JB2A art keeps its own license, so tokens with it baked in are for your own games.
- **Auto animate** with AI tools on cuts out the part behind each moving tip (a wing, a head, a tail) with the selection model and makes it a region pin: the pin sits where the part joins the body and the whole part turns there, instead of only the art near the tip bending. Parts the model gets wrong (most of the figure, or the body itself) are left as plain pins, and without AI tools Auto animate works as before.

### Fixed

- A region pin moved or turned a long way now carries its region whole; before, any move past a small blend distance squashed the region in place instead of moving it.
- **Auto animate** no longer gives one limb two parts (a strip along a wing's edge as well as the whole wing), which made the strip flap on its own.
- A region's tint now moves with the art while it animates, instead of staying where it was painted; while painting, the art holds still as before.

## 2.3.3 - 2026-10-30

### Added

- **Original background inside the frame** (with pop-out): the picture as it was, backdrop included, fills the frame opening while only the cut-out parts (heads, horns, weapons) pop out over the frame. Works with Auto and AI removal and with animation.
- **Create token image** button on the actor sheet portrait, beside Tokener: opens the Token Creator directly without loading the token art list first.
- **AI background removal model** setting (per browser): **Fast** (MODNet, ~7 MB, the default), **Better** (ISNet, ~44 MB) or **Best** (RMBG-1.4, ~44 MB), or **Custom** with any Hugging Face model id that has a transformers.js background-removal build. The larger models cut illustrated art and soft gradient backgrounds more cleanly and take a few seconds per image. ISNet is AGPL-3.0 and RMBG-1.4 is non-commercial, so check the license before commercial use.

### Fixed

- With **Keep background** on, the pop-out brushes (**B** / **E**) and click-to-select are greyed out instead of looking usable and doing nothing.

## 2.3.2 - 2026-10-30

### Changed

- **Remove** and **Restore** are now one **Touch-up brush** (**Q**): drag removes leftovers, right-drag or Alt-drag brings the original back (**R** still starts it in restore mode and **X** swaps).
- **Paint** and **Erase** are now one **Pop-out brush** (**B**): drag to pop parts out, right-drag or Alt-drag to keep them inside (**E** still starts it in keep-inside mode and **X** swaps). The brush only works outside the frame opening, so strokes can cross the frame edge freely, and the outline and tint of popped parts are shown only where they actually pop out.

### Added

- Animation studio, motion: Shift+click selects several pins (Escape clears the selection with the pin tool); each keyframe has an easing (**Smooth**, **Linear**, **Hold**) and a rotation (-45 to 45 degrees) so pins can tilt parts of the art; playback can **Loop** or **Ping-pong** (presets and Auto animate applied in Ping-pong swing over the forward half; switching the mode keeps existing keyframes).
- New presets **Flap**, **Wave**, **Hover**, **Shiver** and **Look** beside **Bob**, **Sway** and **Breathe**. Bob, Sway, Look, Shiver and Flap act on the selected pins, **Wave** on 2+ selected pins in selection order with follow-through delay, **Breathe** needs 2+ pins, and Breathe and Hover move all pins.
- **Auto animate** places pins (head, chest, two base anchors, up to two limb or weapon tips) and an idle: Breathe on the head and chest, Bob on the head, Flap or Sway on the tips; anchors stay still.
- **Effects** in the Animate card: **Wind**, **Wobble**, **Flicker**, **Glow** and **Particles** (embers, smoke, sparkles, snow, drips). Flicker covers the whole figure; the others apply to the whole figure or a painted region (region brush **F**: drag paints, right-drag or Alt-drag removes), and do nothing until that region is painted. **Glow** on the whole figure is an aura behind the art inside the frame; on a painted region (such as eyes) it glows on top. Particles start from the art's rest pose (they do not follow pin bends). All effects loop seamlessly, and tokens with active effects save as an animated WebM. A new token image starts a fresh animation (pins and effects are cleared).
- **Ring effects** in the Frame card (dynamic token ring): **Pulse**, **Gradient**, **Background wave** and **Spectral**, Foundry's built-in ring effects. They work on still tokens and need no video or https. The ticked effects are applied to the ring; none ticked turns them off.
- Projects: every save also writes `<token>.tokener.json` next to the token (sources added by upload or paste are saved as `<token>-source.png`) and the token or prototype remembers it. Opening the creator on that token reloads the full project (images, framing, options, masks, touch-ups, pins, effects, regions) while the token still shows that art. **Open project** in the Image card loads any project file, for example after **Save only**. If a project cannot be loaded the creator stays as it was and shows why; a failed project save never blocks the token save.
- **Flip horizontal** and **Flip vertical** in the Image card mirror the token or portrait image being edited, together with its cut-out, touch-ups, pop-out mask, effect regions and pins, so nothing has to be redone. In Portrait mode a portrait linked to the token image flips the token too, while a **Separate image** portrait flips on its own. A flipped image is saved as a rendered portrait (the original file is not mirrored). Projects remember the flips.
- Tokener opens instantly: the picker shows a loading state while the art index is built, the index warms up in the background once the world has loaded, and it is cached in the browser (IndexedDB) until the installed modules or their versions, the custom folder settings, the image tag overrides or Tokener itself change. Art added any other way (for example new files in an existing folder) appears after **Rescan** in the picker sidebar. A failed build shows no art and is retried the next time the picker opens.
- **Animate portrait** in the Portrait card (shown when the token animation moves): Actor, Portrait, Both and Save only also save the portrait as an animated WebP (`<token>-portrait.webp`, 15 fps, up to 512 px on the long side) that plays the token animation in the portrait's shape, framing and background, so character sheets show it moving. Only a portrait that shows the token's image (linked, or a separate portrait without its own image or flip) can be animated, and only while the token animation is available. With the original background the uncut image bends behind the figure, and glow and particles follow the figure. Browsers that cannot encode WebP, or an animated portrait that fails to encode, save the still portrait and say so.
- **Move a region** in the Animate card: select a pin and paint the part it moves (a wing, a tail, a raised weapon). The whole painted area then shifts and turns with that pin as one solid piece, blending into the art around it, instead of only bending the art near the pin. Region pins show as squares; **Plain pin** turns one back into a bending pin. Regions are saved with the project and can be undone like other brush strokes.
- **Lasso a region** next to it: draw an outline around the part instead of painting it, and everything inside joins the pin's region. A right or Alt drag cuts the outline back out. Each outline undoes in one step.

### Fixed

- **Effects stay inside the ring**: particles and region glow no longer drift outside the token's ring or frame into the empty space around it.
- **No ring line through popped-out parts**: a wing or horn breaking out of the ring no longer shows a faint outline of the ring's inner edge across it.
- **Auto animate** gives each part its own motion instead of one shared move: raised parts (horns, a held weapon) sway side to side, wings flap together, and tails swing across their length. Parts trail the body by different amounts and the head bobs a beat after the chest breathes, so the figure no longer moves in lockstep. Farther tips move more.
- **Auto animate** no longer leaves every pin selected, so the next preset you click only moves the pins you pick, and it no longer puts both tip pins on one part when the frame cuts that part twice (two wings now flap as a pair).

## 2.3.1 - 2026-10-30

### Fixed

- Fixed a visible line across pop-out tokens just below the centre: art above the automatic pop-out line was drawn a second time inside the frame, so semi-transparent parts (soft edges, wings, AI cut-outs) looked denser there, and the pop-out shadow darkened the art below the line. Popped parts and their shadow are now drawn only outside the frame opening.

## 2.3.0 - 2026-10-30

### Added

- Animated tokens: in the Token Creator, the new **Pin** tool (**P**) pins parts of the art and the **Animate** card keyframes them or applies the **Bob**, **Sway** and **Breathe** presets over a 1-4 s loop. Tokens with moving pins save as a transparent looping WebM (up to 512 px) instead of a still WebP, and work with the painted frame, pop-out and the dynamic token ring (Tokener also plays ring subject videos Foundry leaves paused). The preview pauses while a mask or touch-up tool is in use; **Breathe** also moves anchor pins and needs at least two pins. Needs Foundry opened over https or on localhost and a browser that can encode VP9.
- Optional AI ranking for **Auto compose** (AI tools only): a small rim-occlusion model (about 670 KB, shipped with the module, plain JavaScript, non-generative) adds a small advisory bonus to each layout's score. If the model cannot load, Auto compose keeps its usual ranking.

## 2.2.1 - 2026-10-27

### Added

- New client setting **Show Token HUD button** hides the Tokener button from the Token HUD for users who only open Tokener from the actor sheet or actor directory ([#4](https://github.com/roileaf/tokener/issues/4)).
- Token art is now found in modules that keep it under `pictures/`, as the German PF2e modules do: `pictures/tokens` and `pictures/portraits`, and one folder deeper such as `pictures/book-of-the-dead/tokens` ([#3](https://github.com/roileaf/tokener/issues/3)).

## 2.2.0 - 2026-10-27

### Added

- Added a Token Creator, opened from the **Create token** button in the Tokener picker. Load art from Foundry files, your computer, the actor portrait, drag-and-drop or the clipboard, then drag and scroll to frame it.
- Automatic background removal samples the backdrop around the top corners and flood-fills it away, with tolerance and edge-softness controls. An optional AI mode downloads a background removal model in the browser on first use, and falls back to the original image if it cannot load. AI tools are off by default and only appear once a GM turns on the new **Enable AI-assisted tools** world setting.
- Two frame styles: a painted border (colour, width, optional fill and a pop-out effect that lets the cut-out break over the top of the frame) or a **Dynamic token ring** subject that enables Foundry's ring with optional ring and background colours. The ring preview uses the world's configured ring art (core steel, bronze or a module's ring) and colouring, and the subject is clipped to the ring's inner edge so the ring stays visible, with optional pop-out over the top.
- Pop-out masking: with **Pop out of frame** on, use **Paint** and **Erase** brushes on the preview to choose exactly which parts of the cut-out break out of the painted frame or dynamic ring. **Auto** restores the default area above the frame opening and **Clear** removes all pop-out. The mask follows the art when you move or zoom it.
- Mask shortcuts: Shift-drag paints and Alt-drag or right-drag erases from any tool, **B**/**E**/**V** switch between paint, erase and move, **[**/**]** or Ctrl+wheel resize the brush, **A** resets to Auto and Ctrl+Z / Ctrl+Shift+Z undo and redo. A brush outline follows the pointer. While a mask tool is active the whole cut-out is ghosted behind the frame and the parts that pop out are outlined in gold, so you can see exactly what you are adding or removing.
- **Auto compose** (Token mode): one click reads the cut-out, finds the head (even under raised weapons, spiky hair or a beard), tries several framings and pop-out choices, scores them on head placement and size, frame fill, tasteful pop-out and awkward cuts, applies the best and shows the top four as thumbnails to pick from. With AI tools enabled, long popped parts (weapons, staves, horns) are completed with click-to-select so the whole part pops out. Everything stays editable and undoable.
- **Breakout room** for pop-outs: with **Pop out of frame** on, the frame or dynamic ring is drawn smaller inside the token (0–50% extra room, 25% by default) so swords, fists, hair and wings can reach past its outer edge instead of stopping at it. On apply the token is enlarged by the same amount on top of its normal scale (a small creature stays at 0.8), so the frame or ring keeps the size it would have without breakout. PF2e size autoscale is paused while breakout art is applied, since it would otherwise reset the enlargement, and is restored when other art replaces it. Auto compose plans layouts with the frame at its smallest, gives each layout just the room its popped parts need (so a raised sword is not cut flat by the token edge, and layouts with nothing popped get no room), and adds a full breakout choice that also pops out side parts. Parts already cut off by the edge of the source picture are left inside the frame, where the frame hides the cut.
- Popped parts cast a soft shadow onto the frame or ring and the map around the token (**Shadow under popped parts**, on by default), so they read as in front of it.
- Dynamic ring subjects now stop exactly where the world's ring art begins, measured from the ring texture itself. Clipping at the ring's colour band left a dark gap on rings whose band starts inside the art (the core bronze ring: band at 0.60, art at about 0.675).
- Separate token and portrait images: in Portrait mode choose **Image: Separate image** and load a different picture for the portrait, with its own background removal, touch-ups and framing. **Actor** and **Both** then save each target from its own image. In Token mode, **From portrait** turns the finished, edited portrait into the token's image so you can frame it as a token while the portrait keeps its own.
- Manual background touch-ups: **Remove** (Q) and **Restore** (R) brushes paint background away or bring original pixels back, and **Fill remove** (G) clicks away a connected patch of similar colour (right-click or Alt-click restores one). While a touch-up tool is active the removed parts show faded red. Touch-ups work in Token and Portrait mode, survive changes to tolerance or removal mode, share undo/redo with the pop-out mask, and **Reset touch-ups** clears them.
- Smarter automatic pop-out: instead of a fixed column above the frame, Auto now pops out every part of the cut-out above a line just below the token centre, so hair, horns, ears, wings and raised weapons break out while the lower body stays cropped.
- Click-to-select pop-out (AI tools only): the **Select** tool (**W**) uses a Segment Anything model (SlimSAM, Apache-2.0, ~14 MB, downloaded on first use) to pick out the part you click and add it to the pop-out; right-click or Alt-click removes a part. The image is analysed once, then each click takes a fraction of a second. Analysis starts as soon as you pick the tool, the status line shows download progress, and the model is cached by the browser (on https or localhost) so later sessions skip the download.
- Portrait editing: switch the Token Creator between **Token** and **Portrait** to frame the same art as a portrait with its own zoom and position, in its original shape or 1:1, 2:3 or 3:4, on the original backdrop, transparent (the cut-out) or a solid colour. **Actor**, **Portrait** and **Both** save the edited portrait; if you never change it, the original image is used as before.
- View zoom for the Token Creator preview (40%–400%) that only changes how large the editor shows the token, not the token itself: use the magnifier buttons, **-** / **=** / **0** or Alt+wheel, and middle-drag to pan. Zoomed out, the art outside the token is shown dimmed with a dashed outline of the token edges.
- Bigger Token Creator work area (480px preview) with the shortcut list folded into a **Shortcuts** section.
- The Token Creator uses the same dark cards, buttons, segmented toggles and checkboxes as the picker.
- Created tokens are saved as WebP to `worlds/<world>/tokener` (configurable with the new **Created token folder** setting) and can be applied to the token, actor or both with the usual revert history. Ring colour changes are now captured and restored by revert.

## 2.1.7 - 2026-09-21

### Fixed

- Fixed a ghost token image appearing on the canvas where a token had previously been placed after changing an actor's art from the sidebar or sheet. Foundry keeps unsaved drop previews registered as actor dependents, and PF2e redrew them on art changes; Tokener now prunes stale dependents before updating the actor.

## 2.1.6 - 2026-09-17

### Improved

- Deferred token art indexing until the Tokener picker is first opened so catalog discovery no longer stalls canvas startup or movement.
- Added bounded concurrent module scanning while preserving candidate order and results, substantially reducing large catalog build times.

## 2.1.5 - 2026-09-17

### Fixed

- Fixed portrait-only changes replacing an actor's default token art when Foundry automatically synchronized default artwork.
- Fixed portrait-only history restores changing the actor's default token art.

## 2.1.4 - 2026-05-31

### New

- Added multi-step token art history so repeated Tokener changes can be reverted one step at a time or restored from a history dialog.
- Added thumbnail previews and art names to the Tokener history dialog.
- Added Shift + right-click on the Token HUD button to restore the original token art when multiple history entries exist.

## 2.1.3 - 2026-05-29

### New

- Added a client-side token browser grid size slider so art thumbnails can be resized from the picker.

## 2.1.2 - 2026-05-26

### Fixed

- Fixed single-image previews so square token art stays centered in a square frame instead of stretching across the full preview width.

## 2.1.1 - 2026-05-23

### Fixed

- Fixed player-owned Token HUD access behind a GM-configurable world setting.

## 2.1.0 - 2026-05-23

### New

- Added a Tokener button to actor sheet images plus actor directory/sidebar actor controls.
- Added per-image import/export JSON for GM-added image tags in the image tag editor.

### Improved

- Token art scale controls now default to the current scene token scale or actor prototype token scale.
- Per-image tag JSON now exports only custom GM tags so it can be imported onto any image.

### Fixed

- Fixed image previews that could open without a visible image when token art was unavailable.
- Fixed failed card previews retargeting image-tag edits to the wrong art source.

## 2.0.0 - 2026-05-10

### New

- Added system profiles so native compendium art mappings are read from the active system id.
- Added system-agnostic module startup while keeping PF2e legacy mapping support in the PF2e profile.

### Improved

- Rebranded the visible module name to Tokener while keeping the `pf2e-tokener` module id for compatibility.
- Removed the PF2e-only manifest system relationship so the module can be enabled in other systems.

## 1.0.7 - 2026-05-08

### New

- Added separate per-card token scale and dynamic ring scale sliders with live selected-token preview.
- Added reset buttons for both scale sliders.

### Improved

- The dynamic ring scale slider only appears for token art that uses a dynamic ring subject.
- Removed scale slider hover tooltips so they no longer cover the slider value text.

## 1.0.6 - 2026-05-07

### Fixed

- Preserved the picker result scroll position after applying token art.

## 1.0.5 - 2026-05-07

### New

- Added GM image tag overrides for all token art sources while keeping original source tags read-only.

### Fixed

- Preserved the picker result scroll position after saving image tags and changing tag filters.

## 1.0.4 - 2026-05-07

### New

- Added two-folder dynamic token support so custom folder artwork can also supply the dynamic token subject image.

## 1.0.3 - 2026-05-07

### New

- Added a DialogV2 custom token folder settings menu with folder picker support.
- Added source-level tag assignment for custom folders using the indexed tag categories from the token picker.
- Added custom folder structure support with searchable `folder:*` tags from nested custom art folders.
- Added a custom folder browser that previews image thumbnails while choosing custom folder sources.
- Added custom GM-defined image tag groups and values for custom folder art.
- Added advanced custom folder paths for separate token, portrait/artwork, and dynamic token subject folders.

### Improved

- Styled the custom folder tag selector as compact grouped controls.
- Custom folder tags now apply to every indexed token image from that folder.

### Fixed

- Custom folder settings now preserve structured tagged folder entries while remaining compatible with legacy plain path settings.

## 1.0.2 - 2026-05-07

### New

- Added a DialogV2 custom token folder settings menu with folder picker support.
- Added source-level tag assignment for custom folders using the indexed tag categories from the token picker.

### Improved

- Styled the custom folder tag selector as compact grouped controls.
- Custom folder tags now apply to every indexed token image from that folder.

### Fixed

- Custom folder settings now preserve structured tagged folder entries while remaining compatible with legacy plain path settings.

## 1.0.1 - 2026-05-06

### New

- Added favorites for token art results.
- Added a star button on each result card so preferred art can be marked quickly.
- Added a `Favorites` filter beside `Tags` to show only starred art.
- Added tag exclusion so unwanted traits, gear, families, or categories can be filtered out.
- Added `Show more` paging when source, tag, or favorites browsing has more than 120 matches.
- Added associated tags to the right-click fullscreen preview.
- Added a highlighted HUD button state when the selected token or actor has a Tokener change that can be reverted.
- Added right-click revert on the highlighted HUD button.
- Favorites are saved per Foundry client, so each user can keep their own preferred art list.

### Improved

- Reworked the tag picker into a distinct `Filters` panel with grouped tag facets.
- Selecting a source, tag, excluded tag, or favorites filter with an empty search now browses matching art automatically.
- Search, sources, tags, favorites, and revert controls now live in the left sidebar so token results keep more space in the picker.
- Removed the redundant reset-tags icon button. The visible `Clear tags` button remains when tags are active.

### Fixed

- Fixed tag category chips being clipped inside the `Filters` panel.
- Fixed search results not scrolling inside the picker window.
- Fixed the picker background changing color while scrolling through long result lists.
- Fixed right-click preview tags being spaced too far apart on wide screens.

## 1.0.0 - 2026-05-05

Initial release of PF2e Tokener.

### New

- Added a PF2e Tokener button to the Token HUD.
- Added a searchable gallery for token images from enabled token art modules.
- Added support for Foundry VTT v13 and v14.
- Added support for common PF2e token packs, including Bestiaries, Monster Core, Monster Core 2, NPC Core, Character Gallery, Myth and Magic, Draconic Codex, and similar packs.
- Added support for older PF2e token art packs such as PF2e All Tokens.
- Added automatic matching for token images, actor portraits, and token ring subject art when a module provides them.
- Added `Best matches` for exact or same-name results.
- Added broader search results for related names and terms.
- Added tag-aware search for supported galleries, including searches like `ancestry:human`, `equipment:sword`, `family:warrior`, `category:humanoid`, and `tag:magic`.
- Added a visible `Tags` picker for browsing and applying tag filters without knowing the exact search syntax.
- Added a `Revert last` control to restore art from before the last Tokener action on the selected token or actor.
- Added matched tag chips on search results when tags helped find that art.
- Added multi-source filtering so you can search one token pack or several token packs at once.
- Added result counts and current-token markers.
- Added compact thumbnail cards for quick browsing.
- Added tooltips for long token names and source names.
- Added right-click fullscreen preview.
- Added side-by-side actor portrait and token image preview.
- Added close button, `Escape` close, and click-outside close for previews.
- Added a real Foundry application window for the token picker so it stays open while the canvas pans.
- Converted the token picker window to a Handlebars ApplicationV2 template for easier UI maintenance.
- Added canvas pan and zoom resilience so the picker stays usable while the scene view changes.
- Added English localization.

### Actions

- Added `Token`, which changes only the selected token on the current scene.
- Added `Actor`, which changes the actor portrait and the actor's default token art.
- Added `Portrait`, which changes only the actor portrait.
- Added `Both`, which changes the selected scene token and the actor's default token art.

### Improved

- Source filtering now searches all indexed sources, not only sources that matched the selected token first.
- Search can now find results from other enabled token packs even when the selected token came from a different source.
- Tag browsing now uses all discovered datasheet tags instead of only a short top-tag list.
- Tag browsing now has grouped categories, tag search, active tag chips, and a clear-tags button.
- Search, sources, tags, and revert controls now live in a left sidebar so token results get more of the picker window.
- Selected tags now stay as chips instead of being inserted into the main search text.
- The search box now starts empty while best matches still use the selected token automatically.
- Token datasheets are now discovered from common datasheet folders in token modules, so more installed token packs can contribute searchable tags.
- Duplicate results from the same token image are merged so the richer result is shown.
- Folder-based token images can now pick up matching actor portraits and token ring subject art when those images use the same filename.
- Character Gallery entries now show actor images when portrait art is available.
- Monster Core 2 entries now show actor images when portrait art is available.
- Result cards now show the art name and keep the source module in the tooltip.

### Fixed

- Fixed action buttons stretching every card in the same grid row.
- Fixed missing tooltips on shortened names.
- Fixed single-source dropdown limitations by replacing it with a multi-source picker.
- Fixed searches being too limited after opening the picker from a specific token.
- Fixed cases where a token result showed no actor image even though the source module had one.
- Fixed Monster Core 2 results such as Dragon Adult Phase showing token art without actor art.
- Fixed Character Gallery preview results missing actor portrait art.
- Fixed broad results repeating the selected token name on every card instead of showing each result's real name.
- Fixed result titles disappearing on non-current cards after moving the source module into the tooltip.
- Fixed fullscreen preview panes showing broken image placeholders when that side has no valid art.

### Notes

- PF2e Tokener does not include art. It uses art from enabled modules.
- Some modules only provide token images, so the fullscreen preview may show only the token image for those results.
- Utility images such as treasure, hazards, rings, point trackers, or backgrounds may not have actor portraits.
- Reload the world after enabling or disabling token art modules.
