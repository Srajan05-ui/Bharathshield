# Cloudflare deployment preparation

This guide describes deployment choices; no cloud resources are created by this repository.

## Frontend: Cloudflare Pages

1. Connect the GitHub repository in Cloudflare Workers & Pages and choose the reviewed branch. The current implementation is on `feature/backend`; merge through the agreed review process before using a stable production branch.
2. Set the root directory to `frontend`, the build command to `npm run build`, and the output directory to `dist`. Use Node 22.
3. Set `VITE_API_BASE_URL` to the public HTTPS origin of the deployed backend, for example `https://api.example.com`. It is embedded in public frontend assets: never put API keys, private tokens, or secrets in any `VITE_` variable.
4. Configure the backend `ALLOWED_ORIGINS` with the exact Pages/custom-domain origin, including scheme. Rebuild the frontend when its build-time API origin changes.
5. Verify health, scam check, legal search, resources and offline save/search in the deployed browser. Static response headers are defined in `frontend/public/_headers`.

If a same-origin proxy to the backend is configured instead, `VITE_API_BASE_URL` may be omitted; `/api` requests then go to the page's origin. Pages does not automatically provide this proxy.

## Backend: compatibility decision required

Cloudflare Python Workers support FastAPI through their ASGI integration, but the current Uvicorn/SQLAlchemy application cannot be deployed unchanged as a Worker. It uses local SQLite/FTS5, a local JSON embedding index, background process assumptions, and an in-memory rate limiter/deduplicator. Python Workers' filesystem is ephemeral and not shared between instances, so it is not durable SQLite storage.

Two approaches need assessment before deployment:

- Keep the existing backend on a compatible container host with HTTPS and persistent storage; connect Pages through `VITE_API_BASE_URL` and restricted CORS.
- Adapt the backend to the Workers runtime and Cloudflare storage services. This requires a separate architecture, compatibility testing of dependencies and provider HTTP calls, migration of search/index storage, and distributed abuse controls. No migration or cost assumptions are made here.

Secrets such as `BHARATGEN_API_KEY` belong only in backend secret storage. Do not expose them through Pages variables prefixed `VITE_`.

References: [Cloudflare Pages build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/), [FastAPI on Python Workers](https://developers.cloudflare.com/workers/languages/python/packages/fastapi/), and [Python Workers filesystem](https://developers.cloudflare.com/workers/languages/python/stdlib/).
