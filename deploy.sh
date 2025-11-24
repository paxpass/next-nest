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

# Quick wait and status check
echo "Waiting 30 seconds for services to initialize..."
sleep 30

echo "Current service status:"
sudo docker-compose ps

echo "To view logs: sudo docker-compose logs -f"

# Check if services are running
echo "Checking service status..."
sudo docker-compose ps

echo "Deployment complete!"
# echo "Frontend: http://$SERVER_IP"
echo "Backend API: http://$SERVER_IP:3000"
