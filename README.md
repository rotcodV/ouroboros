# Ouroboros

The production site for https://ouroboros.co.za lives in `public/`. Serve this directory with a static HTTP server, for example `python -m http.server 8000 --directory public`.

Vercel uses the repository root and serves `public/` without a build. The older Next.js sources remain in `app/` for reference. The npm scripts run that older version.

Keep the animation segments, scrub previews, fallback video, posters, gold emblem and audio together with index.html. The scroll player interpolates 60 FPS footage on high refresh rate displays.

To test, open `/?audit=scroll` or `/?audit=wheel` and run the benchmark. Check music playback with the sound button on a real phone.
