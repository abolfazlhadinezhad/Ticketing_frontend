FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html vite.config.js ./
COPY fonts/ fonts/
COPY src/ src/
RUN npm run build

FROM nginx:1.28-alpine
ENV TICKETING_PROXY_SCHEME=\$scheme TICKETING_CLIENT_IP=\$remote_addr
ENV NGINX_ENVSUBST_FILTER=^TICKETING_
COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist/ /usr/share/nginx/html/
COPY fonts/ /usr/share/nginx/html/fonts/
COPY access-denied.html /usr/share/nginx/html/access-denied.html
EXPOSE 8080
