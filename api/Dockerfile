# Image officielle Node.js 26 (LTS), version légère
FROM node:26-alpine

WORKDIR /app

# On installe d'abord les dépendances (mis en cache si elles ne changent pas)
COPY package*.json ./
RUN npm ci --omit=dev

# Puis on copie le code
COPY src ./src

# On ne tourne pas en administrateur
USER node

EXPOSE 3000
CMD ["node", "src/index.js"]
