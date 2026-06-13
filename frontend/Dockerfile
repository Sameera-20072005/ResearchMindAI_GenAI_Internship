# Base node image
FROM node:18-alpine AS builder

WORKDIR /app

# Copy dependency configs
COPY package.json package-lock.json* ./
RUN npm ci

# Copy codebase and build
COPY . .
RUN npm run build

# Runner stage
FROM node:18-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

# Copy built files
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public

EXPOSE 3000

CMD ["npm", "start"]
