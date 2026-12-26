FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY rpg-connect-server.js rpg-activity-protocol.js rpg-table-policy.js rpg-spell-intent.js ./
ENV PORT=3000
EXPOSE 3000
CMD ["node", "rpg-connect-server.js"]
