# Stage 1: build
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files and install all deps (needed for build)
COPY package*.json ./
RUN npm install

# Copy source and build
COPY . .
RUN npm run build

# Stage 2: production
FROM node:18-alpine

WORKDIR /app

# Copy only necessary files
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/dist ./dist
RUN npm install --production

EXPOSE 3001

# Limit Node memory to prevent OOM
CMD ["node", "--max-old-space-size=512", "dist/main.js"]
