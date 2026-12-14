# Eventra frontend

## Local development

Install dependencies and run the Vite development server:

```sh
npm ci
npm run dev
```

The development server proxies `/api` requests to `http://localhost:4000`.

## Production

The backend serves the built frontend from the same origin. On Render, update the
existing backend web service's build and start commands as described in
[backend deployment](../backend/README.md#deployment-render-same-frontend-and-api-url).
The frontend uses relative `/api` requests in production, so leave `VITE_API_URL`
unset.
