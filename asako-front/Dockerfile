# Utiliser l'image officielle Node.js
FROM node:18

# Définir le répertoire de travail
WORKDIR /usr/src/app

RUN npm config set fetch-retry-maxtimeout 120000 \
 && npm config set fetch-retry-mintimeout 20000 \
 && npm config set fetch-retries 5

ENV NODE_OPTIONS=--openssl-legacy-provider

# Copier les fichiers de package et installer les dépendances
COPY package*.json ./
# COPY node_modules ./node_modules
RUN npm install --legacy-peer-deps

# Copier le reste de l'application
COPY . .

# Exposer le port de développement de React (3000 par défaut)
EXPOSE 3000

# Démarrer l'application en mode développement
CMD ["npm", "start"]
