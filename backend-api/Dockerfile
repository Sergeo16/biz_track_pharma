FROM node:18-alpine

WORKDIR /app

# Install OpenSSL for Prisma (Alpine uses openssl, not openssl1.1-compat)
RUN apk add --no-cache openssl

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npx prisma generate

EXPOSE 3000

CMD ["npm", "run", "start:prod"]
