#!/bin/bash

# Quick Fix Script for Port Issues
# Run this on your EC2 instance

set -e

echo "🚀 QUICK FIX FOR PORT ISSUES"
echo "============================"
echo ""

# Navigate to project directory
cd ~/file-sharing-app 2>/dev/null || cd ~/app 2>/dev/null || {
    echo "❌ Cannot find project directory. Please run from the project root."
    exit 1
}

echo "1. 🔄 Restarting all services..."
docker compose down
sleep 5
docker compose up -d
sleep 20

echo ""
echo "2. 🔥 Configuring firewall..."
sudo ufw --force enable
sudo ufw allow 22/tcp
sudo ufw allow 3000/tcp
sudo ufw allow 8081/tcp
sudo ufw reload

echo ""
echo "3. 🐳 Checking container status..."
docker compose ps

echo ""
echo "4. 🏥 Testing local connectivity..."
echo "Backend health:"
curl -sf http://localhost:8081/actuator/health && echo "✅ Backend OK" || echo "❌ Backend failed"

echo "Frontend:"
curl -sf http://localhost:3000 && echo "✅ Frontend OK" || echo "❌ Frontend failed"

echo ""
echo "5. 🌐 Testing external connectivity..."
echo "Testing from external IP..."

# Get current public IP
public_ip=$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4 2>/dev/null || echo "54.174.51.155")

echo "Backend external test:"
curl -sf --connect-timeout 5 http://$public_ip:8081/actuator/health && echo "✅ Backend accessible externally" || echo "❌ Backend NOT accessible externally"

echo "Frontend external test:"
curl -sf --connect-timeout 5 http://$public_ip:3000 && echo "✅ Frontend accessible externally" || echo "❌ Frontend NOT accessible externally"

echo ""
echo "📋 SUMMARY:"
echo "==========="
echo "If external tests failed, you need to:"
echo "1. Go to AWS Console → EC2 → Security Groups"
echo "2. Edit inbound rules for your instance"
echo "3. Add rules for ports 3000 and 8081"
echo "4. Source: 0.0.0.0/0"
echo ""
echo "🌐 Test URLs:"
echo "Frontend: http://$public_ip:3000"
echo "Backend: http://$public_ip:8081/actuator/health"
echo ""
echo "✅ Quick fix complete!"

