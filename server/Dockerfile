FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
RUN mkdir -p /data && chown node:node /data
USER node
ENV NODE_ENV=production HOST=0.0.0.0 PORT=5000 ROOM_STORE_PATH=/data/rooms.json
EXPOSE 5000
CMD ["node", "src/server.js"]
