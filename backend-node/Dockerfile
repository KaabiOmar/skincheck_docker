# Image Node officielle (légère)
FROM node:20-alpine

# Dossier de travail dans le container
WORKDIR /app

# Copier uniquement les fichiers nécessaires à l'installation
COPY package*.json ./

# Installer les dépendances
RUN npm install --production

# Copier le reste du code
COPY . .

# Exposer le port de l'API
EXPOSE 3000

# Commande de démarrage
CMD ["node", "server.js"]
