FROM node:20-slim

WORKDIR /app

# Copy package files first for better caching
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application code
COPY . .

# Expose frontend port
EXPOSE 5177

# Run development server
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
