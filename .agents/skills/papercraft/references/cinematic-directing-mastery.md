# CINEMATIC DIRECTING & PAPERCRAFT FILMMAKING MASTERY
*(Permanent Cross-Studio Training Manual — Hollywood, Pixar, Studio Ghibli, Makoto Shinkai, Chinese Donghua, Korean Cinema & Vietnamese Historical Storytelling)*

> **MANDATORY RULE FOR EVERY FUTURE VIDEO**: Read and apply ALL 5 Pillars below on every film built with `PAPERCRAFT`, `2D-Story`, or `POV`. Never revert to flat tabletop pans, generic geometric stick figures, sparse empty villages, or approximate `j/n` audio-visual timing!

---

## PILLAR 1 — 100% LINE-LOCKED & CLAUSE-LOCKED VOICE-TO-VISUAL SYNC (ZERO DRIFT!)

**The Anti-Pattern (BANNED FOREVER)**:
- Splitting a scene's total duration `[scene.start, scene.end]` into uniform fractions `lerp(t0, t1, j / n)` — this guarantees visuals cut early before the narrator speaks or lag behind the voice!

**The Mandatory Sync Engine (`buildBeatTimeline` in `lib/paper-camera-3d.js`)**:
1. **Direct Line Binding**: Every single shot MUST specify the exact `lineId` (or `[startLineId, endLineId]`) from `voice_timeline.json`. Its `[t0, t1]` comes directly from `LINES[startIdx].start` to `LINES[endIdx].end` (or `LINES[endIdx + 1].start`).
2. **Sub-Sentence Clause Interpolation (`phraseTime(line, keyword)`)**:
   - When one spoken sentence mentions 2–4 sequential items (e.g., *"đúc cho ta một con ngựa sắt, một chiếc roi sắt và một tấm áo giáp sắt"* or *"rèn kiếm, đúc giáp, mài giáo"*):
   - Calculate the exact normalized character offset `pos = line.text.indexOf(keyword) / line.text.length`, and trigger that exact prop/camera focus at:
     `t_exact = line.start + (line.end - line.start) * clamp(pos - 0.03, 0, 0.92)`
     *(the `-0.03` lead ~`0.12–0.20s` gives the paper hinge time to swing upright right as the syllable lands on the viewer's ear!)*
3. **Dynamic Action Speed-Matching**:
   - If a rapid montage or action sentence lasts only `3.0s` while describing 3 actions, scale actor movement speed & hinge rise speed proportionally (`duration <= 3.5s -> fast snap-cut + 1.6x actor cadence`) so visuals ALWAYS keep pace with fast narration!

---

## PILLAR 2 — FULL 3D VERTICAL & PSYCHOLOGICAL CAMERA GRAMMAR (`lib/paper-camera-3d.js` + `lib/paper-sky-dome.js`)

**The Anti-Pattern (BANNED FOREVER)**:
- Locking the camera permanently at a 40–50° downward tabletop angle and only panning left/right!

**The 8 Mandatory Cinematic Camera Moves** (derived from **Pixar**, **Hollywood**, **Anime**, and **Korean Cinema**):

| Camera Archetype | Pitch / Roll / Lens | Psychological / Story Purpose | Concrete Examples |
| :--- | :--- | :--- | :--- |
| **1. Worm's-Eye Sky Look-Up** (`lookup`) | `pitch: -15° to -62°`, low `camY: 0.8..2.2` | Awe, divinity, towering scale, looking into the heavens | Hero looking up at an aircraft, dragon, soaring iron horse, sunbeams, or colossal giant! |
| **2. Frog-in-a-Well Look-Up** (`wellLookup`) | `pitch: -55° to -80°`, `camY: 0.4` inside cylinder | Confinement, narrow worldview, dramatic circular framing | **Ếch ngồi đáy giếng** peering straight UP through dark moss-brick well walls at a tiny circle of blue paper sky & passing clouds! |
| **3. Vertigo Abyss / Pit Plunge** (`lookdown`) | `pitch: +72° to +89°`, high `camY` looking straight down | Dread, depth, vertigo, tactical map clarity, vulnerability | Standing on a cliff edge looking down into a deep chasm/ocean, peering down into a well, crater, or giant footprint! |
| **4. Vertical Tilt-Up Sweep** (`tiltUp`) | Smooth sweep `pitch: +14° → -48°` | Reveal towering architecture, ascension, hope | Camera starts on a warrior's boots/earth and tilts smoothly UP his armor to his face & the blazing sky behind him, or tracks Thánh Gióng ascending into clouds! |
| **5. Vertical Tilt-Down Reveal** (`tiltDown`) | Smooth sweep `pitch: -20° → +75°` | Descent from myth to earth, tragedy, plunging into danger | Starting on bright paper clouds and tilting smoothly down to a burning village or into a dark river gorge! |
| **6. Pixar Emotional Push-In / Arc** (`pushIn` / `orbit`) | `dist: 28 → 16`, subtle arc | Empathy, quiet realization, intimacy | Slow creeping push-in on a grieving parent, a silent child, or a king studying a battle map. |
| **7. Korean / Hollywood Dutch Tilt** (`dutch`) | `roll: ±8° to ±16°` | Psychological shock, chaos, imminent invasion | Enemy army breaching the border, betrayal, weapon snapping in mid-battle! |
| **8. Shinkai Foreground-Blur OTS & Rack Focus** (`ots` / `rackFocus`) | Low `pitch: +8°..+22°`, foreground prop blurred near lens + `setFocus` pull | Extreme spatial depth, bittersweet contrast | Looking past a blurred bamboo leaf / spear tip / window frame toward a distant towering palace or blazing twilight sky! |

**CRITICAL 3D SKY & ABYSS ARCHITECTURE RULE (`lib/paper-sky-dome.js`)**:
- Whenever ANY shot tilts up (`pitch < 28°`), you **MUST** mount `createPaperSkyDome(...)` in the scene:
  - A textured matte-paper gradient hemisphere dome (supports live mood switching: `day`, `golden`, `dusk`, `storm`, `forge`, `night` with paper stars & crescent moon!),
  - Multi-tiered 3D layered cut-paper cumulus clouds drifting overhead (inspired by **Studio Ghibli** & **Makoto Shinkai**),
  - Volumetric diagonal paper god-rays (`tia nắng xuyên mây`) & translucent horizon mist bands (inspired by **Chinese Donghua Shanshui**),
  - And for well/pit/cliff shots, build real 3D cylindrical/layered paper well walls (`createWellShaft`) or stepped abyss rings (`createAbyssPit`) so tilting `-75°` UP or `+85°` DOWN is **100% enclosed, textured, and visually breathtaking**!

---

## PILLAR 3 — HIGH-DETAIL MULTI-LAYER CHARACTER, OBJECT & NATURE ART (`lib/paper-vn-art.js`)

**The Anti-Pattern (BANNED FOREVER)**:
- Drawing characters as 1 simple rectangle + 1 circle with 2 dot eyes, armor as a grey box, or trees as 3 green blobs!

**Mandatory Craft Standard (`10–18` Layered Ink/Cut Details per Asset)**:
Every hero, villager, animal, weapon, fire, and tree MUST have an **instantly recognizable silhouette AND rich printed cut-paper detail**:

1. **Distinct Character Archetypes**:
   - **Baby (`vnBabyInCradle` / `vnToddler`)**: Round chubby cheeks with warm pink blush, traditional Vietnamese topknot (`tóc trái đào` / `chỏm tóc`), bright expressive eyes with white specular catchlight, embroidered red diamond bib (`yếm đào`) with gold trim, tiny curved arms & legs, resting inside a woven curved bamboo cradle with rockers & quilted blanket!
   - **Elderly Farmer (`vnElder`)**: Distinct silver hair bun (`búi tóc bạc`) or traditional black headwrap (`khăn mỏ quạ` / `khăn đóng`), subtle smile/worry crease marks, weathered brown `áo nâu tứ thân`, woven waist sash, distinct posture & held prop (rice basket, bamboo strips, hoe).
   - **Working Peasant (`vnFarmer`)**: Varied authentic costumes (`áo nâu`, `yếm màu`, `váy đụp`, `khố Lạc Việt`, woven `nón lá` with stitched rings & chin strap), distinct job silhouette — plowing, carrying curved shoulder-pole (`đòn gánh`) with hanging baskets, swinging pestle (`chày giã gạo`), casting fishing net, weaving!
   - **Armored Hero / General (`vnWarrior`)**: Layered fish-scale / lamellar iron armor (`giáp vảy cá / giáp lá sắt`) with individually drawn overlapping metallic plates + rivets + lit highlights, sculpted shoulder pauldrons (`giáp vai`), crested/plumed helmet (`mũ trụ`), billowing crimson cape (`áo choàng`), fierce determined eyebrows, belt buckle medallion, and articulated weapon!
   - **King / Mandarin (`vnKing`)**: Embroidered dragon/sun-bird royal robe (`hoàng bào / áo giao lĩnh`), ornate feathered Đông Sơn crown or golden `mũ xung thiên`, dignified beard, ivory/gold scepter.
2. **Detailed Weapons, Tools & Elements**:
   - **Spear / Halberd (`vnSpear`)**: Wood-grain shaft, gleaming leaf-shaped steel blade with center ridge, **flowing crimson silk tassel (`tua rua đỏ`)** below the blade!
   - **Forged Sword (`vnSword`)**: Fuller groove along steel blade, brass dragon crossguard, cord-wrapped hilt, pommel ring!
   - **Detailed Iron Armor Display (`vnArmorStand`)**: Chestplate with layered horizontal lamellae, shoulder guards, waist tassets (`tấm che hông`), crested helmet on top!
   - **Multi-Layer Fire (`vnFlame`)**: 3–4 jagged overlapping cut-paper flame tongues (deep scarlet outer → vivid tangerine mid → luminous butter-yellow core + detached rising spark flecks!).
   - **Organic Multi-Canopy Trees & Bamboo (`vnBanyanTree`, `vnBambooGrove`)**: Gnarled roots + textured bark grain + `18–26` individual layered leaf clusters in 3 value steps + hanging banyan roots (`rễ đa`) or segmented bamboo culms with tapered leaf fans!
   - **Detailed Animals (`vnBuffalo`, `vnWarElephant`, `vnIronHorse`, `vnFrog`)**: Expressive curved horns, tufted tail, saddled war-howdah (`bành voi sơn son`), sculpted muscular horse mane/armored barding/glowing eyes/nostril fire, expressive green frog with big golden eyes!

---

## PILLAR 4 — LIVING WORLD & CROWD DENSITY LAW ("LÀNG PHẢI RA LÀNG, XƯỞNG PHẢI RA XƯỞNG!")

Never depict a "village" with 2 houses and 2 motionless people, or a "royal forge" with 1 grey box!
- **Living Village Minimum Checklist**:
  - `6–10` varied houses (curved-roof stilt houses, thatched cottages, village communal gate / `cổng làng`, banyan tree `cây đa bến nước sân đình`, rice drying yard, bamboo hedges).
  - `10–15` simultaneously active villagers doing **at least 5 DIFFERENT jobs**: (1) farmer + water buffalo plowing rice paddy, (2) 2 villagers rhythmically pounding rice in mortar, (3) 2–3 people walking with bouncing shoulder poles (`gánh lúa/gánh nước`), (4) fisherman paddling dugout boat on river, (5) children chasing colorful kites & chickens pecking on the yard, (6) hearth smoke curling from roofs + bird flock overhead!
- **Living Forge / Workshop Minimum Checklist**:
  - `2+` roaring stone furnaces with flickering multi-tongue flames & pumping leather bellows (`bễ thổi lửa`),
  - Glowing molten crucible & red-hot anvil,
  - **Every single object mentioned in narration visibly displayed & animated**: glowing swords, spears, shields, iron armor plates, helmet, iron rod, iron horse frame,
  - `4–6` hammering blacksmiths + glowing flying spark bursts + rising chimney smoke!
- **Living Battlefield Minimum Checklist**:
  - Distinct opposing silhouettes (Vietnamese warriors vs. enemy formations), war banners fluttering, war chariots/elephants/cavalry moving, flying arrows/spears/fire blasts, layered battle smoke & embers, defeated troops physically folding flat row-by-row!

---

## PILLAR 5 — CROSS-STUDIO CINEMATOGRAPHY SYNTHESIS

1. **Hollywood & Pixar (Emotional Arc & Staging)**:
   - Camera angle tracks the hero's emotional arc: start weak/small -> high angle; rise to heroic climax -> dramatic low-angle worm's-eye view!
   - Clear silhouettes: never stack dark hero over dark backdrop; separate hero with warm rim/backlight, mist band, or lighter ground wash!
2. **Studio Ghibli & Makoto Shinkai (Nature & Sky as a Living Character)**:
   - Treat clouds, wind-rippled grass, dappled sunlight (`komorebi`), falling rain streaks, and twilight god-rays as emotional storytellers.
   - Use blurred foreground framing elements (a swinging bamboo branch, stone well rim, temple pillar) to multiply 3D depth!
3. **Chinese Donghua (Mythic Scale & Atmospheric Ink-Wash Depth)**:
   - Stack 3–4 distance planes (crisp hero foreground → sharp midground landmark → pale misty mountain ridges → towering volumetric sky) so every epic moment feels monumental!
4. **Korean Cinema (Kinetic Editing & Visual Tension)**:
   - Crisp beat-matched cuts, OTS confrontations, Dutch tilts during crisis, and stark visual juxtaposition (peaceful village warmth vs. cold invading steel).
