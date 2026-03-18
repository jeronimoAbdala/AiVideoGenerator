# Prompt Engineering Guide for AI Video Generation

## Universal Formula

```
[Subject + Action] + [Environment/Setting] + [Style/Mood] + [Camera Movement] + [Technical Quality]
```

**Example:**
```
A red fox leaps gracefully through a snowy forest clearing.
Soft winter light filters through pine trees, casting long blue shadows.
Cinematic, photorealistic. Slow tracking shot from right to left. 4K.
```

---

## Text-to-Video Prompts

### Camera Movements
- `static shot` — no camera movement
- `slow dolly in` / `slow dolly out` — camera moves toward/away from subject
- `pan left` / `pan right` — horizontal swivel
- `tilt up` / `tilt down` — vertical swivel
- `tracking shot` — camera follows the subject
- `aerial drone shot` — bird's eye view, moving
- `handheld` — slight natural shake, realistic
- `crane shot` — camera rises or descends

### Lighting Terms
- `golden hour` — warm sunset/sunrise light
- `magic hour` — twilight, blue/orange split
- `overcast` — soft diffuse light, no hard shadows
- `dramatic side lighting` / `chiaroscuro`
- `neon-lit` — colorful urban artificial light
- `natural daylight` — neutral, clean
- `candlelight` / `firelight` — warm, flickering

### Style Keywords
- `cinematic` / `film-quality` / `35mm film`
- `photorealistic` / `hyperrealistic`
- `anime style` / `Studio Ghibli style`
- `oil painting` / `watercolor` / `charcoal sketch`
- `noir` / `black and white`
- `vaporwave` / `cyberpunk`
- `documentary style`

### By Provider

**Runway (50–100 words ideal):**
```
A lone lighthouse stands on rocky cliffs during a stormy night.
Massive waves crash against the rocks. Dark clouds race across the sky.
Lightning flashes illuminate the scene. Cinematic, dramatic. Static wide shot.
```

**FAL.ai / Kling (25–75 words ideal):**
```
Cherry blossoms falling from trees in a Japanese garden. Koi pond, gentle ripples.
Golden afternoon light. Slow aerial drift, top-down angle. Cinematic.
```

**Replicate / Minimax (50–150 words, more descriptive):**
```
A futuristic megacity at night. Flying cars stream between glass towers.
Holographic advertisements reflect on wet streets below. Rain falls steadily.
Neon colors—cyan, magenta, amber. Camera slowly descends from sky level
to street level, revealing pedestrians with umbrellas. Blade Runner aesthetic. 4K cinematic.
```

---

## Image-to-Video Prompts

**Key principle**: The image provides the scene. Your prompt describes ONLY the motion.

### Good Motion Prompts
- `"gentle breeze blowing leaves"` — subtle natural movement
- `"camera slowly zooms in"` — camera moves, scene static
- `"character turns their head slowly"` — subject motion
- `"clouds drift across the sky"` — background motion
- `"water ripples spreading outward"` — texture motion
- `"hair and clothes move in the wind"` — cloth/hair sim
- `"eyes blink naturally"` — subtle face animation

### Avoid
- Describing objects already in the image
- Describing new objects to appear
- Scene changes or cuts

---

## Video Edit Prompts

**Key principle**: Describe the transformation as a delta (what changes), not the result.

### Good Edit Prompts
- `"apply oil painting style"` ✓
- `"add heavy rainfall"` ✓
- `"convert to black and white noir style"` ✓
- `"make it look like a vintage 8mm film"` ✓
- `"add falling snow"` ✓
- `"apply anime art style"` ✓
- `"add dramatic storm clouds to the sky"` ✓

### Avoid
- `"a black and white scene"` ✗ (not a transformation instruction)
- `"rainy weather"` ✗ (too vague)
- `"completely different scene"` ✗ (too radical for edit models)

---

## Common Mistakes

1. **Too vague**: `"make a cool video"` → Be specific about subject, action, style
2. **Too long (for Kling/FAL)**: Keep under 100 words or quality degrades
3. **Contradictory**: `"static shot of a fast chase"` — movement and static conflict
4. **Overcrowded**: Too many subjects at once → focus on 1–3 main elements
5. **No style anchor**: Always include at least one style term like `cinematic` or `photorealistic`
