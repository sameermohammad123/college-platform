FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
RUN mkdir -p uploads
ENV NODE_ENV=production
EXPOSE 5001
CMD ["npm", "start"]
