FROM node:20

# Create a non-root user
RUN useradd -m myuser
USER myuser

WORKDIR /app

# Update package index and install dependencies
RUN apt-get update && \
    apt-get install -y \
    chromium \
    && rm -rf /var/lib/apt/lists/*

# Copy package.json and package-lock.json
COPY package*.json ./

# Install npm dependencies
RUN npm ci

# Copy the rest of the application source code
COPY . .

# Expose port 3000
EXPOSE 3000

# Run Prisma generate and start the application
CMD ["sh", "-c", "npx prisma generate && npm run dev"]
