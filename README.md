# 3-Tier Task Manager (K8s Learning Project — Step 1: Code + Dockerfiles)

## Structure
```
3tier-app/
├── backend/          Node.js + Express + Mongoose API
│   ├── server.js
│   ├── package.json
│   ├── Dockerfile
│   └── .dockerignore
├── frontend/         React (Vite) app, served by nginx
│   ├── src/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── nginx.conf.template
│   ├── Dockerfile
│   └── .dockerignore
└── docker-compose.yml   for local testing only
```

## How the tiers depend on each other

**backend → mongodb**
`server.js` connects using `MONGO_URI` (env var). If Mongo isn't reachable yet
(very common in k8s — the mongo Pod may not be Ready when backend starts), it
retries every 5s instead of crashing. This matters once you get to
Deployments — no need for an initContainer just to sequence startup.

**frontend → backend**
The React app calls a *relative* path, `/api/tasks`, never a hostname. The
actual routing happens in nginx: `nginx.conf.template` proxies `/api/` to
`http://${BACKEND_SERVICE}:${BACKEND_PORT}/api/`. Those two vars are set at
container start (nginx:alpine auto-runs `envsubst` on files under
`/etc/nginx/templates/`). Defaults are `backend:8000` — which will just work
if you name your k8s backend Service `backend`. No rebuild needed to point
it at a different service name, just change the env var in the Deployment.

**mongodb**
No custom image — use the official `mongo:7` image directly in k8s (you
already have experience with PV/PVC from your Postgres deployment, same
pattern applies here).

## Build images (multi-platform, since your cluster is ARM64)

```bash
cd backend
docker buildx build --platform linux/amd64,linux/arm64 \
  -t burhanchishti/3tier-backend:v1 --push .

cd ../frontend
docker buildx build --platform linux/amd64,linux/arm64 \
  -t burhanchishti/3tier-frontend:v1 --push .
```

## Test locally first with docker-compose

```bash
docker compose up --build
```
- Frontend: http://localhost:3000
- Backend health: http://localhost:8000/api/health
- Mongo: localhost:27017

Confirm tasks persist and the health check shows `mongo: connected` before
moving to k8s manifests.

## Next steps (not in this step)
- Namespace + Deployments/Services for all three tiers
- Secret for Mongo credentials, ConfigMap for non-secret env vars
- PVC for mongo data (local-path, like your Postgres setup)
- Ingress for the frontend
