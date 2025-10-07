# Utiliser l'image officielle Node.js
FROM node:16

# Définir le répertoire de travail
WORKDIR /usr/src/app

RUN npm config set fetch-retry-maxtimeout 120000 \
 && npm config set fetch-retry-mintimeout 20000 \
 && npm config set fetch-retries 5

# Copier les fichiers de package et installer les dépendances
COPY package*.json ./
RUN npm install --legacy-peer-deps

# Change ownership and permissions
RUN chown -R node:node /usr/src/app/node_modules && \
    chmod -R 755 /usr/src/app/node_modules

# Copier le reste de l'application
COPY . .

# Exposer le port de développement de React (3000 par défaut)
EXPOSE 3000

# Démarrer l'application en mode développement
CMD ["npm", "start"]

# Construire l'application pour la production
# RUN npm run build

# Utiliser une image Nginx pour servir l'application
# FROM nginx:alpine
# COPY --from=0 /app/build /usr/share/nginx/html

# Exposer le port 80 pour Nginx
# EXPOSE 80

# Démarrer Nginx
# CMD ["nginx", "-g", "daemon off;"]
