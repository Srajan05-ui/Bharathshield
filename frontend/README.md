# JanSuraksha frontend

Run `npm ci`, then `npm run dev` from this directory. Start the backend separately with `python -m uvicorn backend.app.main:app --reload` from the repository root. Development defaults to `http://127.0.0.1:8000`; production defaults to the site's own origin. Set `VITE_API_BASE_URL` at build time when the API is hosted separately, and ensure backend `ALLOWED_ORIGINS` includes the frontend origin. For same-origin production hosting, configure the web server to proxy `/api` to the backend over HTTPS.

The interface provides message analysis, legal-information search and official resources. In a production build, a service worker caches the app shell after a successful visit. Use **Save guidance** while online to store the public knowledge package on the device, then search it offline. **Remove saved guidance** deletes the saved knowledge package from this browser. Messages and analysis responses are not saved. Android notification monitoring is not implemented.

Navigation uses shareable hash routes (`#home`, `#check`, `#guidance`, `#resources`, and `#offline`) without a server-side router. English, Hindi and Marathi options translate selected interface controls only. Source-linked guidance, analysis results and some interface text remain English and require human review before translation. Other-language input can be submitted, but coverage and retrieval quality are limited and depend on the available backend mode.

For an offline production check, run `npm run build` followed by `npm run preview -- --host localhost --port 5173 --strictPort`. With the backend running, select **Save guidance**; then disconnect and use **Search offline**. Offline guidance is a local keyword search, not offline AI inference. Reviewed translated guidance and a multilingual interface are not yet available.

Run `npm test` for frontend rendering and link-safety regression tests.
