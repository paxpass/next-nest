#!/bin/bash

# Simple deployment script for BookSlate on EC2
set -e  # Exit on any error

echo "Starting deployment..."

# Set default environment variables if not provided
export POSTGRES_PASSWORD=${POSTGRES_PASSWORD:-"your-secure-password"}
export SERVER_IP=${SERVER_IP:-$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4)}

echo "Using SERVER_IP: $SERVER_IP"

# Pull latest changes if this is a git repository
if [ -d ".git" ]; then
    echo "Pulling latest changes..."
    git pull origin feature/google-calendar-integration
fi

# Stop existing containers
echo "Stopping existing containers..."
sudo docker-compose down

# Build and start services
echo "Building and starting services..."
sudo docker-compose up -d --build

# Wait for services to be ready with health checks
echo "Waiting for services to be ready..."

# Wait for PostgreSQL
echo "Waiting for PostgreSQL..."
while ! sudo docker-compose exec -T postgres pg_isready -U postgres >/dev/null 2>&1; do
    echo "PostgreSQL is not ready yet..."
    sleep 2
done
echo "PostgreSQL is ready!"

# Wait for Backend API
echo "Waiting for Backend API..."
while ! curl -f -s http://localhost:3001 >/dev/null 2>&1; do
    echo "Backend API is not ready yet..."
    sleep 2
done
echo "Backend API is ready!"

# Wait for Frontend
echo "Waiting for Frontend..."
while ! curl -f -s http://localhost >/dev/null 2>&1; do
    echo "Frontend is not ready yet..."
    sleep 2
done
echo "Frontend is ready!"

# Check if services are running
echo "Checking service status..."
sudo docker-compose ps

echo "Deployment complete!"
echo "Frontend: http://$SERVER_IP"
echo "Backend API: http://$SERVER_IP:3000"