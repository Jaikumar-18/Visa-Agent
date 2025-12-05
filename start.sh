#!/bin/bash

echo "========================================"
echo "  Visa Management Portal - Quick Start"
echo "========================================"
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "[ERROR] Docker is not running!"
    echo "Please start Docker and try again."
    exit 1
fi

echo "[OK] Docker is running"
echo ""

echo "Starting all services..."
echo "This may take a few minutes on first run..."
echo ""

docker-compose up
