# # ---------- Stage 1: Build ----------
# FROM node:20-alpine AS build
# WORKDIR /app
# COPY package*.json ./
# # Install dependencies using package-lock.json
# RUN npm ci
# COPY . .
# RUN npm run build

# # ---------- Stage 2: Runtime ----------
# FROM nginx:1.31.2-alpine
# # Update Alpine packages to the latest available versions (Docker Scout hardening)
# RUN apk update && apk upgrade --no-cache && apk del curl
# # Create a non-root user
# RUN addgroup -g 1001 nginxgroup && \
#     adduser -S -u 1001 -G nginxgroup nginxuser
# # Copy application files
# COPY --from=build /app/dist /usr/share/nginx/html
# COPY nginx.conf.template /etc/nginx/templates/default.conf.template
# # Give ownership to the non-root user
# RUN chown -R nginxuser:nginxgroup \
#     /usr/share/nginx/html \
#     /var/cache/nginx \
#     /var/run \
#     /etc/nginx
# ENV BACKEND_SERVICE=backend
# ENV BACKEND_PORT=8000
# EXPOSE 8080
# # Health check
# HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
#     CMD wget --spider http://localhost:8080 || exit 1
# USER nginxuser








# ---------- Stage 1: Build ----------
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---------- Stage 2: Runtime ----------
FROM nginx:1.31.2-alpine
RUN apk update && apk upgrade --no-cache && apk del curl
RUN addgroup -g 1001 nginxgroup && \
    adduser -S -u 1001 -G nginxgroup nginxuser
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
RUN sed -i 's#pid\s*/run/nginx.pid;#pid /tmp/nginx.pid;#' /etc/nginx/nginx.conf
RUN chown -R nginxuser:nginxgroup \
    /usr/share/nginx/html \
    /var/cache/nginx \
    /var/run \
    /etc/nginx
ENV BACKEND_SERVICE=backend
ENV BACKEND_PORT=8000
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
    CMD wget --spider http://localhost:8080 || exit 1
USER nginxuser