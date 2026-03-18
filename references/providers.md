# Provider Reference

## Google AI Studio — Veo

**API Key env var**: `GEMINI_API_KEY`
**SDK**: `@google/genai`
**Get API key**: https://aistudio.google.com/apikey
**Capabilities**: text-to-video, image-to-video

| Model ID | Label | Duration | Notes |
|----------|-------|----------|-------|
| `veo-2.0-generate-001` | Veo 2 | 5–8 s | Stable, alta calidad |
| `veo-3.0-generate-preview` | Veo 3 (Preview) | 5–8 s | Incluye generación de audio |

### Options

| Option | Values | Default | Description |
|--------|--------|---------|-------------|
| `durationSeconds` | `5`, `8` | `5` | Duration of the generated video |
| `aspectRatio` | `"16:9"`, `"9:16"` | `"16:9"` | Output aspect ratio |
| `numberOfVideos` | `1`–`4` | `1` | Number of videos to generate |
| `personGeneration` | `"allow_adult"`, `"dont_allow"` | `"allow_adult"` | People in video policy |

### Pricing
- Veo 2: ~$0.35 per video second
- Veo 3: ~$0.75 per video second
- Free quota available in AI Studio (limited)

### Notes
- Video generation is async — operations can take 30s–3min
- Generated video URIs require the API key appended as `?key=...`
- Image-to-video reads local uploads directly (base64 encoded)
- Video editing is NOT supported — use descriptive text-to-video prompts instead
