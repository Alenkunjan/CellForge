# CellForge

Installable, responsive battery pack and runtime calculator. Static HTML/CSS/JS, no dependencies, no account required in a standalone deployment.

## Vercel

Import the GitHub repository into Vercel. Use the Other framework preset; the included `vercel.json` configures the `dist` output directory with no build. Deploy on the Hobby plan if eligible. No environment variables are required.

## Local preview

Serve the `dist` folder with a local static HTTP server. PWA installation requires HTTPS or localhost. Once the service worker has cached the app, calculations and PDF reports work offline. On iOS use Safari's Share > Add to Home Screen.

## Safety

All calculations and layouts are educational estimates. Cell and BMS limits, charging profile, protection, and construction must be verified against manufacturer specifications.
