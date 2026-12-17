# JanSuraksha frontend

Run `npm install`, then `npm run dev` from this directory. Start the backend separately with `python -m uvicorn backend.app.main:app --reload` from the repository root. The default backend URL is `http://127.0.0.1:8000`; set `VITE_API_BASE_URL` in a local frontend `.env` to override it. Ensure the backend `ALLOWED_ORIGINS` includes the Vite origin shown in the terminal.

The interface provides message analysis, legal-information search and official resources. In a production build, a service worker caches the app shell after a successful visit. Use **Save guidance** while online to store the public knowledge package on the device, then search it offline. **Remove saved guidance** deletes the saved knowledge package from this browser. Messages and analysis responses are not saved. Android notification monitoring is not implemented.

For an offline production check, run `npm run build` followed by `npm run preview -- --host localhost --port 5173 --strictPort`. With the backend running, select **Save guidance**; then disconnect and use **Search offline**. Offline guidance is a local keyword search, not offline AI inference. Reviewed translated guidance and a multilingual interface are not yet available.
