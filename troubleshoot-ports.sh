#!/bin/bash

# Port Troubleshooting Script for File Sharing Platform
# Run this on your EC2 instance to diagnose port issues

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

warn() {
    echo -e "${YELLOW}[WARNING] $1${NC}"
}

error() {
    echo -e "${RED}[ERROR] $1${NC}"
}

info() {
    echo -e "${BLUE}[INFO] $1${NC}"
}

echo "🔍 PORT TROUBLESHOOTING DIAGNOSTIC"
echo "=================================="
echo ""

# Check if running on EC2
log "Step 1: Checking if we're on EC2..."
if [ -f /sys/hypervisor/uuid ] && [ `head -c 3 /sys/hypervisor/uuid` == ec2 ]; then
    info "✅ Running on EC2 instance"
else
    warn "⚠️  Not running on EC2 - this script is designed for EC2"
fi

# Check Docker and containers
log "Step 2: Checking Docker and containers..."
if ! command -v docker &> /dev/null; then
    error "❌ Docker is not installed!"
    exit 1
fi

if ! sudo systemctl is-active --quiet docker; then
    error "❌ Docker service is not running!"
    sudo systemctl start docker
    log "✅ Started Docker service"
fi

# Check container status
log "Step 3: Checking container status..."
cd ~/file-sharing-app 2>/dev/null || cd ~/app 2>/dev/null || {
    error "❌ Cannot find project directory. Please run from the project root."
    exit 1
}

echo "📋 Container Status:"
docker compose ps

# Check if containers are running
backend_running=$(docker compose ps --format "table {{.Name}}\t{{.Status}}" | grep backend | grep -c "Up" || echo "0")
frontend_running=$(docker compose ps --format "table {{.Name}}\t{{.Status}}" | grep frontend | grep -c "Up" || echo "0")
db_running=$(docker compose ps --format "table {{.Name}}\t{{.Status}}" | grep db | grep -c "Up" || echo "0")

if [ "$backend_running" -eq 0 ]; then
    error "❌ Backend container is not running!"
    log "Restarting backend..."
    docker compose restart backend
    sleep 10
fi

if [ "$frontend_running" -eq 0 ]; then
    error "❌ Frontend container is not running!"
    log "Restarting frontend..."
    docker compose restart frontend
    sleep 10
fi

if [ "$db_running" -eq 0 ]; then
    error "❌ Database container is not running!"
    log "Restarting database..."
    docker compose restart db
    sleep 15
fi

# Check ports locally
log "Step 4: Checking local port accessibility..."

echo "🔌 Local Port Tests:"
echo "Backend (8081):"
if curl -sf http://localhost:8081/actuator/health > /dev/null 2>&1; then
    echo "✅ Backend responding locally"
    curl -s http://localhost:8081/actuator/health | jq . 2>/dev/null || curl -s http://localhost:8081/actuator/health
else
    echo "❌ Backend not responding locally"
    echo "Backend logs:"
    docker compose logs --tail=20 backend
fi

echo ""
echo "Frontend (3000):"
if curl -sf http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ Frontend responding locally"
else
    echo "❌ Frontend not responding locally"
    echo "Frontend logs:"
    docker compose logs --tail=20 frontend
fi

# Check firewall status
log "Step 5: Checking firewall configuration..."

echo "🔥 Firewall Status:"
if command -v ufw &> /dev/null; then
    sudo ufw status
    echo ""
    echo "UFW Rules for our ports:"
    sudo ufw status | grep -E "(3000|8081|22)" || echo "❌ No rules found for ports 3000, 8081, or 22"
else
    warn "UFW not installed - checking iptables..."
    sudo iptables -L | grep -E "(3000|8081|22)" || echo "No iptables rules found"
fi

# Check if ports are listening
log "Step 6: Checking if ports are listening..."

echo "🔍 Port Listening Status:"
if command -v netstat &> /dev/null; then
    echo "Ports 22, 3000, 8081:"
    sudo netstat -tlnp | grep -E ':(22|3000|8081)\s' || echo "❌ Ports not listening"
elif command -v ss &> /dev/null; then
    echo "Ports 22, 3000, 8081:"
    sudo ss -tlnp | grep -E ':(22|3000|8081)\s' || echo "❌ Ports not listening"
else
    warn "Neither netstat nor ss available"
fi

# Check Docker port mappings
log "Step 7: Checking Docker port mappings..."

echo "🐳 Docker Port Mappings:"
docker ps --format "table {{.Names}}\t{{.Ports}}" | grep -E "(backend|frontend|db)"

# Get public IP
log "Step 8: Getting instance information..."

echo "🌐 Instance Information:"
public_ip=$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4 2>/dev/null || echo "Could not get public IP")
private_ip=$(curl -s http://169.254.169.254/latest/meta-data/local-ipv4 2>/dev/null || echo "Could not get private IP")

echo "Public IP: $public_ip"
echo "Private IP: $private_ip"
echo "Expected Public IP: 54.174.51.155"

if [ "$public_ip" != "54.174.51.155" ]; then
    warn "⚠️  Public IP doesn't match expected IP (54.174.51.155)"
fi

# Test external connectivity
log "Step 9: Testing external connectivity..."

echo "🌍 External Connectivity Tests:"
echo "Testing from external IP..."

# Test backend from external
if curl -sf --connect-timeout 10 http://54.174.51.155:8081/actuator/health > /dev/null 2>&1; then
    echo "✅ Backend accessible externally"
else
    echo "❌ Backend NOT accessible externally"
    echo "This indicates a security group or firewall issue"
fi

# Test frontend from external
if curl -sf --connect-timeout 10 http://54.174.51.155:3000 > /dev/null 2>&1; then
    echo "✅ Frontend accessible externally"
else
    echo "❌ Frontend NOT accessible externally"
    echo "This indicates a security group or firewall issue"
fi

# Security group check instructions
log "Step 10: Security Group Check Instructions..."

echo ""
echo "🔧 SECURITY GROUP FIX REQUIRED:"
echo "================================"
echo ""
echo "If external tests failed, you need to fix your AWS Security Group:"
echo ""
echo "1. Go to AWS Console → EC2 → Security Groups"
echo "2. Find your instance's security group"
echo "3. Click 'Edit inbound rules'"
echo "4. Add these rules:"
echo ""
echo "   Type: Custom TCP"
echo "   Port: 3000"
echo "   Source: 0.0.0.0/0"
echo "   Description: Frontend"
echo ""
echo "   Type: Custom TCP"
echo "   Port: 8081"
echo "   Source: 0.0.0.0/0"
echo "   Description: Backend"
echo ""
echo "   Type: SSH"
echo "   Port: 22"
echo "   Source: 0.0.0.0/0 (or your IP)"
echo "   Description: SSH"
echo ""
echo "5. Save rules"
echo ""

# Restart services
log "Step 11: Restarting services..."

echo "🔄 Restarting all services..."
docker compose down
sleep 5
docker compose up -d
sleep 15

echo ""
echo "📊 Final Status Check:"
docker compose ps

echo ""
echo "✅ Troubleshooting complete!"
echo ""
echo "🌐 Test URLs:"
echo "Frontend: http://54.174.51.155:3000"
echo "Backend: http://54.174.51.155:8081/actuator/health"
echo ""
echo "If still not working, check AWS Security Group settings!"

