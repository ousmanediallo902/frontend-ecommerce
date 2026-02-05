# =========================
# Stage 1 : Build React
# =========================
FROM node:20 AS build

WORKDIR /app

# Installer les dépendances
COPY package*.json ./
RUN npm ci

# Copier le code source
COPY . .

# Configuration de l'URL de l'API pour le build
ARG VITE_API_BASE_URL=http://localhost:8089
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

# Build React (Create React App)
RUN npm run build

# =========================
# Stage 2 : Serve with Nginx
# =========================
FROM nginx:alpine

# Nettoyer le contenu par défaut de Nginx
RUN rm -rf /usr/share/nginx/html/*

# Copier le build React vers Nginx
COPY --from=build /app/dist /usr/share/nginx/html

# Exposer le port 80
EXPOSE 80

# Lancer Nginx
CMD ["nginx", "-g", "daemon off;"]
