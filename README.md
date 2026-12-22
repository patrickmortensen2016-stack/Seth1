# Anything AI

A responsive, mobile-first creative AI website inspired by the uploaded sketch. It includes Seth, a small friendly mascot, a prompt composer, file attachments, and modes for chat, music-writing, image prompts, code, and stories.

## Run locally
Open `index.html` in a modern browser. For best results, serve the folder with a local static web server.

## Connect Google Gemini
1. Open [Google AI Studio API keys](https://aistudio.google.com/app/apikey).
2. Create an API key.
3. Open Anything AI and choose the gear icon.
4. Paste the key and save.
5. Select a mode and send a prompt.

The app calls Gemini's `generateContent` API from the browser. Music mode creates original lyrics, concepts, and music-generator prompts; it does not synthesize an audio file. Image mode creates detailed image prompts; it does not render images.

## Publish on GitHub Pages
1. Create a GitHub repository.
2. Upload the contents of this ZIP to the repository root.
3. In **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`.
4. Save, then open the published URL.

## Important key safety
This static demo stores the API key in browser local storage and sends it directly to Google's API. Anyone who can access the browser profile may be able to use that key. Do not put a shared API key into a public website. For a public app, add a server-side backend that keeps the key secret, applies authentication and rate limits, and proxies AI requests. Never commit API keys to GitHub.
