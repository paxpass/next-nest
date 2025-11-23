#!/bin/bash

# Simple deployment script for BookSlate on EC2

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
docker-compose down

# Build and start services
echo "Building and starting services..."
docker-compose up -d --build

# Wait for services to be ready
echo "Waiting for services to start..."
sleep 30

# Check if services are running
echo "Checking service status..."
docker-compose ps

echo "Deployment complete!"
echo "Frontend: http://$SERVER_IP"
echo "Backend API: http://$SERVER_IP:3000"

# Clean up old images
echo "Cleaning up old Docker images..."
docker system prune -f

echo "Deployment finished successfully!"