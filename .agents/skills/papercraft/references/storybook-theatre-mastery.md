# Storybook Cut-Paper Theatre & Continuous One-Take Mastery
> Distilled directly from forensic visual + audio + motion analysis of 4 high-craft Vietnamese papercraft reference films (`Rùa và Thỏ`, `1747 Scorbut / Vitamin C`, `Ếch Ngồi Đáy Giếng`, `Thầy Bói Xem Voi`).

---

## 1. Visual Material DNA — Watercolor Cut-Paper Theatre (Shadow-Box Diorama)
1. **Cold-Pressed Watercolor Cardstock (NEVER flat vector fills)**:
   - Every character, tree, bush, hill, building, and ground sheet uses textured **warm cotton watercolor paper** with subtle organic pigment blotches, soft dry-brush edges, and visible tactile grain (`paintWatercolorWash` in `lib/paper-theatre-rig.js`).
2. **True Stacked 3D Z-Relief Sub-Parts (THE #1 Craft Signature)**:
   - Characters are NOT single flat stickers. Every facial feature and costume accent is a **separate extruded cardstock piece stacked forward in Z (`+0.04` to `+0.16` units)** casting a miniature drop shadow onto the base layer:
     - Base body/head cardstock (`thickness 0.08–0.12`)
     - Raised eyes, movable upper eyelids, glossy-free matte iris rings, raised rosy oval cheek patches
     - Raised eyebrows (tilted for smug/angry/curious), raised noses, raised mustaches/beards, raised sunglasses/crowns/collars
     - Raised swappable mouths (closed smile curve, open red `O` talk/shock cavity, angry frown, bruised cheek X-bandages)
     - Raised 3D decorative plates (e.g., hexagonal shell segments on a tortoise, golden ceremonial saddle on an elephant)
   - **Cut-edge formula**: Every cutout carries a **1.5–2px pale cream raw-paper cut lip** wrapped by a crisp **warm dark-sepia ink contour (`#2c1e14`)**, never a glowing white sticker halo.
3. **Articulated Paper Puppet Limbs & Gestures**:
   - Arms, wings, claws, and legs are **separate cardstock cutouts pivoted cleanly at shoulder/hip joints** with rounded cream seam rims so characters gesture, point accusingly, wave both arms in cheer, beat drums, hold props, hop, or waddle continuously.
4. **Eye-Level & Multi-Plane Theatrical Depth (Not Locked to 45° Top-Down)**:
   - Standard storytelling angle sits **inside the diorama at eye-to-low-medium height (`pitch -4° to +22°`)**, revealing:
     - **Foreground** blurred out-of-focus paper grass/bushes framing the bottom corners
     - **Midground** tack-sharp hero puppets & interactive set pieces along a continuous curving path
     - **Background** receding layers of painted watercolor hills, Vietnamese village roofs (`mái đình cong`), bamboo groves, drifting cut-paper clouds, spinning cut-paper rayed sun, flying kites/birds, and painted pale-blue/golden paper sky!
   - Vertical dramatic moves seamlessly pitch to **`-75°` look-up** (inside a brick well or ascending to Heaven Gate) and **`+60°` look-down** (comedic flattened reveal or peeking down into a crate/well).

---

## 2. Continuous Unbroken One-Take Camera Choreography (KHÔNG Chuyển Cảnh Ngắt Ngang!)
Instead of jarring jump-cuts between disconnected stages, lay out the entire story along **ONE continuous connected diorama landscape** (e.g. Left = Village/Pond → Center = Forest Path/Bridge → Right = Cloud Staircase / Heaven Gate / Finish Arch) and fly the camera along a **C1-continuous Catmull-Rom spline (`createContinuousCameraPath` in `lib/paper-camera-3d.js`)**:
- **Horizontal Tracking Dolly**: Camera glides laterally right alongside hopping/walking characters or sweeps smoothly from Character 1 → Character 2 → Character 3 → Character 4 → Character 5 as each one speaks!
- **Vertical Crane / Well Ascent**: Camera tilts smoothly upward (`pitch +15° → -42°`) or cranes smoothly upward following rising rain water or a skyward journey — zero cuts!
- **Push-In Reaction & Grand Pull-Back Reveal**: Smoothly zooms in tight on a puppet's face/eyes/mouth for comedic or emotional beats, then pulls smoothly back to reveal the whole lush diorama world (e.g., revealing the giant elephant behind the 5 masters, or the whole blooming village after rain!).
- **Organic 3-Ring Torn-Paper Iris Wipe (`createPaperIrisWipe`)**: ONLY when a narrative leap genuinely requires switching locations (or highlighting a close-up sensory vignette), use a tactile 3-layer concentric torn-paper iris closing and opening — NEVER a harsh digital cut!

---

## 3. In-World Paper Storytelling Props & Phenomena
- **Paper Title Plaque (`createTitlePlaque`)**: Rounded cream cardstock plaque with dark sepia ink border dropping gently at the opening (`RÙA VÀ THỎ / TRUYỆN NGỤ NGÔN`, `CÓC KIỆN TRỜI / CỔ TÍCH VIỆT NAM`).
- **Stick-Mounted In-World Signboards (`createStickSignboard`)**: Historical dates, counts, or labels (`1747`, `6 NGÀY SAU`, `VITAMIN C`, `ĐỘI QUÂN 4 BẠN`) rising on thin wooden dowels directly out of the diorama floor.
- **Pop-Up Scalloped Imagination Clouds (`createImaginationCloud`)**: Layered tinted watercolor clouds popping up behind a speaking character on spring overshoot to visualize what they are thinking or describing!
- **Comic Paper Brawl Dust Cloud (`createComicDustCloud`)**: 8–12 rotating layered cream spiral paper puffs + popping paper stars + damped camera rumble for slapstick scuffles.
- **Paper Weather & Nature**: Falling crisp paper rain streaks (`createPaperRainSystem`), expanding concentric paper water ripples, drifting autumn leaves, hovering paper butterflies/bees, and spring-hinged sprouts/flowers popping upright when rain falls!

---

## 4. Storytelling, Default `nam-minh-mac-dinh` Voice, Multi-Voice Cast & Dual `16:9` + `9:16` Standards
- **Default Narrator Voice (`nam-minh-mac-dinh`)**: Every Papercraft film defaults to **`nam-minh-mac-dinh`** (`vi-VN-NamMinhNeural`, warm male storyteller cadence) in `scripts/build_paper_audio.py`, leaving **`0.35–0.75s` breathing gaps** for diegetic SFX and **`0.8–1.2s` dramatic silence pauses** right before comedic punchlines.
- **Multi-Voice Character Dialogue + Speaker-Locked Lip-Sync**: Whenever characters speak directly (e.g., Frog/Toad, Bear, Bee, 5 Blind Masters, Tortoise & Hare), switch cleanly to distinct character voices (`vi-VN-HoaiMyNeural` for female/light roles, natural pitch-shaped `NamMinhNeural` for distinct male roles with `aresample=48000` before `asetrate`) and animate ONLY the active speaker's stacked 3D red `O` mouth + gesturing arms + head-nod!
- **Mandatory Simultaneous Dual-Format Render (`16:9` YouTube + `9:16` TikTok/Shorts — ZERO Cropping!)**:
  - Every render exports BOTH `output/<Ten-Phim>/<Ten-Phim>.mp4` (`1920×1080`) AND `output/<Ten-Phim>-9x16/<Ten-Phim>-9x16.mp4` (`1080×1920`) from the **EXACT same 3D scene & mastered audio** via `scripts/render_paper_dual.py`.
  - **Zero-Crop 3D Portrait Camera**: Never center-crop `16:9` into `9:16`! `applyContinuousCamera` automatically detects `aspect < 0.95` and pulls the 3D camera smoothly back along the same viewing ray (`fovY 42°–50°`, preserving ~98% horizontal world width) + shifts `target.y` gently so EVERY character, signboard, and building stays cleanly inside `9:16` ABOVE TikTok's bottom 22% UI!
  - **Extra-Deep Diorama Ground Bounds (`z1 >= 90`, `x0 <= -80`, `x1 >= 95`)**: Tall `9:16` crane/sky pullbacks see much further forward along the ground plane than `16:9`. Always extend `bounds.z1 >= 90` and `createStorybookSkyBackdrop({ width: 235, height: 115 })` so ZERO bottom-edge ground gaps or sky seams ever appear in portrait shots!
  - **Adaptive Captions**:
    - `16:9` YouTube: Subtle crisp single-line bottom white subtitle (`bottom: 4.2%`, `text-wrap: balance;`) with warm dark shadow.
    - `9:16` TikTok/Shorts: Crisp safe-zone subtitle (`bottom: 20.5%`, `left: 6%`, `right: 14%`, `text-wrap: balance;`) clearing both TikTok's bottom caption bar and right-side engagement buttons without single-word orphan lines!

---

## 5. Audio Craft — Vietnamese Folk-Storybook BGM & Warm `<1500Hz` SFX (`scripts/build_paper_audio.py`)
Measured across ALL 4 reference videos:
- **Loudness Standard**: **`-14.0 ± 0.3 LUFS`**, True Peak **`<= -1.5 dBFS`** (2-pass EBU R128).
- **Spectral Warmth Signature**: **`88%–94%` of total audio energy sits BELOW `1500 Hz`**, with **`< 2.0%` above `4000 Hz`** — ultra-warm, intimate, cozy storybook sound with ZERO ear fatigue!
- **Dynamic Vietnamese Folk-Storybook Chamber BGM**:
  - **Đàn Tranh / Pentatonic Zither (`C-D-E-G-A` / `D-E-G-A-B`)** delicate plucked melodies
  - **Playful Pizzicato Bassoon / Cello** walking bass giving bouncy theatrical momentum
  - **Sáo Trúc (Warm Bamboo Flute)** lyrical phrases during wide sky reveals & moral endings
  - **Felt Piano** warm harmonic cushion (`lowpass @ 1400 Hz`)
  - **Mood Transitions & Musical Stops**: Music actively reacts to the story (`pastoral` → `playful` → `journey` → `tense_climb` → **silence/stinger stop on punchline or brawl** → `rain_wonder` → `warm_moral` swell) and ducks smoothly `-5 to -7 dB` beneath narration!
- **24 Warm Diegetic & Paper Foley SFX**: Every pop-up (`paper_pop`, `wood_sign_pop`), title (`marimba_ding`), hop (`boing_hop`), sprint (`zip_fast`), drum (`drum_thud`), brawl (`brawl_cloud`), rain (`rain_pour` + `water_splash`), animal call (`frog_croak`, `bee_buzz`, `bear_growl`), and sprouting flower (`sprout_pop`) fires at exact `phraseTime` timestamps, sculpted warmly under `1500 Hz`!

---

## 6. Hard-Won Production Rules (Verified Across 3 Self-Critique Iterations)
1. **Always `aresample=48000` BEFORE `asetrate=48000*fac` on Edge-TTS MP3s**: Edge-TTS outputs `24000 Hz` audio; skipping `aresample=48000` before `asetrate` doubles sample rate (+12 semitones chipmunk distortion!). Keep natural character pitch shifts within `[-1.8, +1.5]` semitones (`build_paper_audio.py` enforces this automatically).
2. **Organic Curved Silhouettes Only (ZERO Angular Low-Poly Shapes or Self-Intersecting Contours)**:
   - Use `scallopedBushPts`, `paperFlowerPts` (strictly CCW non-self-intersecting contour so `ExtrudeGeometry` never triangulates black bowtie artifacts!), `smileArcPts` (curved upward smile instead of flat bar), `createWatercolorBamboo` (segmented culms + pointed leaf fans), and 60–90 point rolling hills.
   - Hide closed eyelids cleanly (`lid.visible = false`) when eyes are open so boxy eyelid strips never protrude above eyeballs.
3. **Framing & Foreground Clearance for Continuous Camera Glides**:
   - Place foreground macro-blur bushes low and forward (`z >= +6.2`, `scale <= 0.85`) so horizontal tracking dollies never collide with a giant bush blocking the heroes.
   - Keep the spinning rayed cut-paper Sun and drifting clouds at `y = 7.5..11.5` so the painted sky stays alive inside the upper third of eye-level shots.
   - Give multi-character climax stages generous horizontal spread (`>= 1.6` world units per puppet) so every speaking puppet, prop, and roof plaque reads clearly without overlap.
