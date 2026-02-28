FROM node:20-slim

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY server.js .
COPY swagger.json .
COPY komikindo-api.js .

EXPOSE 3006

CMD ["node", "server.js"]
