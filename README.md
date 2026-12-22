# NyaySetu

The active frontend is in this folder and the Express API is in `backend/`.
The nested `nyaaysetu/` copy is not used by the running app.

## Run locally

From this folder, run the backend in one terminal:

```powershell
npm run dev:server
```

Run the frontend in a second terminal:

```powershell
npm run dev
```

Open the URL printed by Vite (normally http://localhost:5173). Sign in with your
existing account, or register an account. Dashboard and private pages require a
real login. Chat history is stored per user in Atlas, with UUID thread IDs and
message IDs. The first message provides the chat title, and latest activity
moves a thread to the front of the history list.

The Vite development and preview servers proxy `/api` to port 5000. For an API
hosted elsewhere, set `VITE_API_URL` to its full API base URL before building.
The backend loads `backend/.env` regardless of the terminal's current folder.

Required backend configuration: `MONGO_URI`, `JWT_SECRET`, and `GEMINI_API_KEY`.
Optional integrations use `GOOGLE_PLACES_API_KEY` and `KANOON_API_KEY`.
Keep `.env` private. Google Places requires an enabled API and billing; if it
cannot respond, the lawyer search displays saved city matches and a notice.

## Checks

```powershell
npm test
npm run lint
npm run build
```

With the backend running and external services configured, opt into live tests:

```powershell
npm --prefix backend run test:live
npm --prefix backend run test:uploads
```

Live checks create a clearly named test account, fictional chat threads, and test
case notes in the configured database. Their generated credentials are stored
in the ignored `backend/.smoke-session.local` file; existing user records are
not changed. Upload tests send only the synthetic fixtures in `backend/tests/fixtures`.
They also exercise the dictionary's normal AI fallback and cache.

For a production build, `npm run build` followed by `npm run dev:server` serves
the built website and API together at http://localhost:5000. The health endpoint
is `/api/health`.

Language preferences persist on the device. Appointments are arranged directly
with lawyers using their contact information; the app does not submit bookings.

## Deploy with GitHub, Render, and Vercel

This project is configured for a split deployment: Render runs the Express API
from `backend/`, and Vercel builds and serves the Vite frontend from this folder.
`render.yaml` defines the backend service; `vercel.json` enables client-side route
fallbacks. Both platforms can deploy from the same GitHub repository.

1. Create an **empty private GitHub repository** (do not add a README or license).
   From this project folder, run `git init -b main`, `git add .`,
   `git status --short`, and `git commit -m "Prepare NyaySetu for deployment"`.
   Check the status output for secrets before committing. `.env` and local smoke
   credentials are ignored. Then add the repository URL as `origin` and run
   `git push -u origin main`.
2. In Render, create a Blueprint from that repository. Set `MONGO_URI`,
   `GEMINI_API_KEY`, and any optional integration keys in the service environment.
   Render generates `JWT_SECRET` from the blueprint. Wait for
   `https://<render-service>.onrender.com/api/health` to report status `ok`.
3. In Vercel, import the repository. Use the project root as the Root Directory,
   `npm run build` as Build Command, and `dist` as Output Directory. Add
   `VITE_API_URL=https://<render-service>.onrender.com/api` as an environment
   variable for Production (and Preview if desired), then deploy.
4. Set Render's `CORS_ORIGIN` to the exact Vercel production origin, for example
   `https://nyaysetu.vercel.app` (no trailing slash). Add the Vercel preview
   origin too only if previews need API access. Save and redeploy the Render
   service after setting it.

Keep API keys only in Render environment settings. `VITE_*` values are included
in the public browser build, so put only the API base URL there, never secrets.
