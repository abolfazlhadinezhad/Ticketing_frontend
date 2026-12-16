FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html vite.config.js ./
COPY fonts/ fonts/
COPY src/ src/
RUN npm run build

FROM nginx:1.28-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/ /usr/share/nginx/html/
COPY fonts/ /usr/share/nginx/html/fonts/
COPY access-denied.html /usr/share/nginx/html/access-denied.html
EXPOSE 8080
