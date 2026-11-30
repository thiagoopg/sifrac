# =====================================================
# Stage 1: Build da SPA Vue 3 + Vite
# =====================================================
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# =====================================================
# Stage 2: Nginx servindo SPA + Proxy Reverso (API, Uploads e Mailpit)
# =====================================================
FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
