# ReGlow International Product Film
An 84-second, 1920×1080, 30fps product advertisement built entirely with Remotion.

## Creative direction
Premium graphite surfaces, ReGlow violet, crisp kinetic typography, controlled parallax, UI-focused storytelling and deliberate pacing. All visuals are authored in React/CSS/SVG. No AI-generated footage, faces, stock mockups or fabricated product capabilities.

The interface scenes are visual reconstructions based on ReGlow's source architecture and documented feature set. They are not captured screenshots or a claim of pixel-identical runtime rendering.

## Source-verified product claims
- Android motion graphics, animation and video editor
- Timeline elements: shapes, text, images, video, audio, freehand drawing, groups, reusable elements, 3D models, lights and null objects
- Keyframe graphs with easing; motion tracking; puppet warp; path and text animation
- 251 effects
- Multi-track audio, effects, voice recording and captions
- MP4, MOV, WebM, GIF and PNG-sequence export
- No watermark; offline use on-device

Source: https://github.com/cezii-pixel/ReGlow

## Local preview
Use Node.js 22+, run npm install, then npm run audio and npm run dev. Open the ReGlowInternationalAd composition in Remotion Studio.

## Render
Run npm run render. Output: out/ReGlow-International-Ad.mp4.

## GitHub Actions
Every push to main and manual workflow_dispatch runs type-checking, generates the original soundtrack/SFX, renders the MP4 and uploads the artifact named ReGlow-International-Ad-1080p.

## Audio
The 84-second soundtrack and transition accents are procedurally synthesized from original oscillators and noise in scripts/generate-audio.mjs. No third-party music or unlicensed sound assets are used.

## Technical spec
84 seconds · 1920×1080 · 16:9 · 30fps · H.264 MP4 · yuv420p · source-editable Remotion composition.