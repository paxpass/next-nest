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

# Show logs in real-time while waiting
echo "Monitoring service startup..."
timeout 300 sudo docker-compose logs -f &
LOGS_PID=$!

# Simple wait with periodic status checks
echo "Waiting for services to be ready (max 5 minutes)..."
for i in {1..60}; do
    echo "Check $i/60..."
    
    # Check if all containers are running
    if sudo docker-compose ps | grep -q "Up"; then
        echo "Services are starting up..."
    fi
    
    sleep 5
done

# Stop the log monitoring
kill $LOGS_PID 2>/dev/null || true

# Check if services are running
echo "Checking service status..."
sudo docker-compose ps

echo "Deployment complete!"
echo "Frontend: http://$SERVER_IP"
echo "Backend API: http://$SERVER_IP:3000"