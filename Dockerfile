# Use the official Node.js LTS Alpine image as a base
ARG NODE_VERSION=24-alpine
ARG PNPM_VERSION=12

# Stage 1: Development Environment
FROM node:${NODE_VERSION}@sha256:8a32c8cf649a49915a66e81e7a609223c708d0adabf288ee3f4077d765542f85 AS development
ARG PNPM_VERSION

# Set working directory first
WORKDIR /app

# Create the app directory and change ownership to the 'node' user
# THEN install pnpm globally. Do this as root.
RUN mkdir -p /app && chown -R node:node /app && \
    npm install -g pnpm@${PNPM_VERSION}

# Switch to the existing non-root user from the base image
USER node

# Set environment variables for development
ENV NODE_ENV=development
ENV CHOKIDAR_USEPOLLING=true
ENV WATCHPACK_POLLING=true
ENV FAST_REFRESH=true
ENV VITE_HMR=true

# Create vite cache directory with proper permissions
RUN mkdir -p /app/node_modules/.vite && chown -R node:node /app/node_modules/.vite

# Copy package manifests as the node user
COPY --chown=node:node package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Copy hook setup needed by the `prepare` lifecycle script during install
COPY --chown=node:node .githooks/setup.sh .githooks/

# Install dependencies using pnpm as the node user
RUN pnpm install

# Copy the rest of the application code as the node user
# Note: We copy everything here, but in 'docker run' for dev, we mount ./src
COPY --chown=node:node . .

# Expose Vite port
EXPOSE 5173

# Start development server with hot reload, accessible externally
CMD ["pnpm", "run", "dev", "--", "--host", "0.0.0.0"]

# Stage 2: Build Environment
FROM node:${NODE_VERSION}@sha256:8a32c8cf649a49915a66e81e7a609223c708d0adabf288ee3f4077d765542f85 AS builder
ARG PNPM_VERSION

# Set working directory first
WORKDIR /app

# Create the app directory and change ownership to the 'node' user
# THEN install pnpm globally. Do this as root.
RUN mkdir -p /app && chown -R node:node /app && \
    npm install -g pnpm@${PNPM_VERSION}

# Switch to the existing non-root user from the base image
USER node

# Set environment variables for build
ENV NODE_ENV=production

# Copy package manifests as the node user
COPY --chown=node:node package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Copy hook setup needed by the `prepare` lifecycle script during install
COPY --chown=node:node .githooks/setup.sh .githooks/

# Install dependencies using pnpm frozen lockfile for reproducibility
RUN pnpm install --frozen-lockfile

# Copy the rest of the application code as the node user
COPY --chown=node:node . .

# Build the application as the node user
RUN pnpm run build

# Stage 3: Production Environment (non-root via nginx-unprivileged)
FROM nginxinc/nginx-unprivileged:stable-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03 AS production

# Drop root privileges: unprivileged image listens on 8080
USER nginx

# Copy custom Nginx configuration for production
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built artifacts from the builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose Nginx port
EXPOSE 8080

# Start Nginx in the foreground
CMD ["nginx", "-g", "daemon off;"] 