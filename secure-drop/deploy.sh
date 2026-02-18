#!/bin/bash
# Secure Drop VPS Deployment Script
# Run this on the VPS after files are copied

set -e

cd /opt/secure-drop

# Create .env from example if it doesn't exist
if [ ! -f .env ]; then
    cp .env.example .env
    echo "Created .env from .env.example"
fi

# Build and start containers
echo "Building and starting containers..."
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build

# Show status
echo ""
echo "Deployment complete! Container status:"
docker compose ps

echo ""
echo "API available at: http://$(curl -s ifconfig.me):8080"
echo "Frontend available at: http://$(curl -s ifconfig.me):3000"
