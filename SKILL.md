---
name: ai-video-generator
description: Use when the user wants to generate, create, or edit videos using AI. Triggers
  when users ask to "generate a video", "create an AI video", "animate an image", "make a
  video from text", or anything involving AI-powered video generation. Uses Google Veo via
  Google AI Studio (Gemini API). Always use this skill when video creation is the goal.
---

# AI Video Generator Skill

## Overview
This platform generates small AI-manipulated graphic videos using **Google Veo** via Google AI Studio (Gemini API):
- **Text-to-Video**: Generate a video from a text prompt using Veo 2 or Veo 3
- **Image-to-Video**: Animate a still image with optional motion prompt

**Backend**: `http://localhost:3001` (Node.js + Express)
**Frontend**: `http://localhost:5173` (Vite + React)
**Provider**: Google AI Studio — `@google/genai` SDK

---

## Quick Start

```bash
# Install dependencies (first time only)
cd backend && npm install
cd ../frontend && npm install

# Start backend
cd backend && npm start

# Start frontend (separate terminal)
cd frontend && npm run dev
```

---

## Generating Videos via the API

### Text-to-Video
```bash
curl -X POST http://localhost:3001/api/jobs \
  -H "Content-Type: application/json" \
  -d '{
    "type": "text-to-video",
    "provider": "google",
    "model": "veo-2.0-generate-001",
    "prompt": "A slow dolly shot of a neon-lit city street at night, rain reflections",
    "options": { "durationSeconds": 5, "aspectRatio": "16:9" }
  }'
```

### Image-to-Video

First upload the image:
```bash
curl -X POST http://localhost:3001/api/upload/image \
  -F "file=@/path/to/image.jpg"
# Returns: { "fileId": "1720000000000-abc123.jpg", ... }
```

Then create the job:
```bash
curl -X POST http://localhost:3001/api/jobs \
  -H "Content-Type: application/json" \
  -d '{
    "type": "image-to-video",
    "provider": "google",
    "model": "veo-2.0-generate-001",
    "imageFileId": "1720000000000-abc123.jpg",
    "prompt": "Camera slowly zooms in, clouds move gently"
  }'
```

---

## Models

| Model | Label | Notes |
|-------|-------|-------|
| `veo-2.0-generate-001` | Veo 2 | Stable, high quality, 5–8s |
| `veo-3.0-generate-preview` | Veo 3 Preview | Latest generation, includes audio |

---

## Prompt Engineering Tips

- Include camera movement: `"slow dolly in"`, `"tracking shot"`, `"static wide angle"`
- Describe lighting: `"golden hour"`, `"neon-lit"`, `"soft overcast"`, `"dramatic shadows"`
- Structure: `[Subject] + [Action] + [Environment] + [Style] + [Camera movement]`
- Keep prompts **50–150 words** for best results
- For image-to-video: describe **motion only**, not the scene content

**Example:**
```
A lone astronaut walks across a barren red desert under a vast starry sky.
Long shadows stretch behind them. Static wide-angle shot, cinematic, 4K.
```

---

## Async Job Polling Pattern

Veo operations can take 30s–3min. Always poll for completion:

```javascript
// Submit
const { id } = await fetch('http://localhost:3001/api/jobs', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    type: 'text-to-video',
    provider: 'google',
    model: 'veo-2.0-generate-001',
    prompt: 'A sunset over the ocean, gentle waves'
  })
}).then(r => r.json());

// Poll
let job;
while (!['completed', 'failed'].includes(job?.status)) {
  await new Promise(r => setTimeout(r, 5000)); // Veo needs more time
  job = await fetch(`http://localhost:3001/api/jobs/${id}`).then(r => r.json());
  console.log(`Status: ${job.status}`);
}

if (job.status === 'completed') {
  console.log('Video URL:', job.videoUrl);
}
```

---

## Configuring the API Key

### Option 1: .env file
```bash
cp .env.example .env
# Add: GEMINI_API_KEY=your_key_here
```

### Option 2: Settings UI
Open http://localhost:5173/settings and enter your Gemini API key.

### Option 3: API
```bash
curl -X POST http://localhost:3001/api/settings \
  -H "Content-Type: application/json" \
  -d '{ "geminiApiKey": "your_key_here" }'
```

**Get your API key**: https://aistudio.google.com/apikey

---

## References
- Provider details and model options: `references/providers.md`
- Prompt engineering guide: `references/prompt-guide.md`
