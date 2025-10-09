#!/bin/bash

# AWS EC2 Deployment Script for File Sharing Application
# Run this script after SSH-ing into your EC2 instance
# Usage: bash deploy-ec2.sh

set -e  # Exit on any error

# Configuration
GITHUB_REPO_URL="https://github.com/balasagar0/file-sharing-platform.git"
PROJECT_DIR="file-sharing-app"
BACKEND_PORT=8081
FRONTEND_PORT=3000
SSH_PORT=22

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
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

# Check if running as root
if [[ $EUID -eq 0 ]]; then
   error "This script should not be run as root. Please run as a regular user."
   exit 1
fi

log "Starting AWS EC2 deployment for File Sharing Application..."

# Step 1: Update system and install Docker + Docker Compose
log "Step 1: Updating system and installing Docker..."

# Detect OS
if [ -f /etc/os-release ]; then
    . /etc/os-release
    OS=$ID
    VERSION=$VERSION_ID
else
    error "Cannot detect OS version"
    exit 1
fi

info "Detected OS: $OS $VERSION"

# Update system based on OS
if [[ "$OS" == "ubuntu" ]] || [[ "$OS" == "debian" ]]; then
    sudo apt update -y
    sudo apt upgrade -y
    
    # Install Docker
    sudo apt install -y apt-transport-https ca-certificates curl gnupg lsb-release
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
    sudo apt update -y
    sudo apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
    
elif [[ "$OS" == "amzn" ]] || [[ "$OS" == "rhel" ]] || [[ "$OS" == "centos" ]]; then
    sudo yum update -y
    
    # Install Docker
    sudo yum install -y docker
    sudo systemctl start docker
    sudo systemctl enable docker
    
    # Install Docker Compose
    sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    sudo chmod +x /usr/local/bin/docker-compose
    
else
    error "Unsupported OS: $OS"
    exit 1
fi

# Add user to docker group
sudo usermod -aG docker $USER
log "Added user to docker group. You may need to log out and back in for this to take effect."

# Step 2: Configure firewall
log "Step 2: Configuring firewall..."

# Install and configure UFW (Ubuntu/Debian)
if command -v ufw &> /dev/null; then
    sudo ufw --force enable
    sudo ufw allow $SSH_PORT/tcp
    sudo ufw allow $BACKEND_PORT/tcp
    sudo ufw allow $FRONTEND_PORT/tcp
    sudo ufw reload
    log "UFW firewall configured"
else
    warn "UFW not available. Please configure security group in AWS Console:"
    warn "Allow inbound traffic on ports: $SSH_PORT (SSH), $BACKEND_PORT (Backend), $FRONTEND_PORT (Frontend)"
fi

# Step 3: Clone repository
log "Step 3: Cloning repository..."

# Remove existing project directory if it exists
if [ -d "$PROJECT_DIR" ]; then
    warn "Directory $PROJECT_DIR already exists. Removing it..."
    rm -rf "$PROJECT_DIR"
fi

# Clone the repository
git clone "$GITHUB_REPO_URL" "$PROJECT_DIR"
cd "$PROJECT_DIR"

log "Repository cloned successfully"

# Step 4: Configure environment variables
log "Step 4: Setting up environment..."

# Create .env file for production
cat > .env << EOF
# Database Configuration
MYSQL_ROOT_PASSWORD=ZXCVbnm@123
MYSQL_DATABASE=filesharing
MYSQL_USER=filesharing_user
MYSQL_PASSWORD=ZXCVbnm@123

# Backend Configuration
SPRING_DATASOURCE_URL=jdbc:mysql://db:3306/filesharing?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
SPRING_DATASOURCE_USERNAME=root
SPRING_DATASOURCE_PASSWORD=ZXCVbnm@123
SPRING_JPA_HIBERNATE_DDL_AUTO=update
SPRING_JPA_SHOW_SQL=true
SPRING_JPA_DATABASE_PLATFORM=org.hibernate.dialect.MySQL8Dialect
JWT_SECRET=5aa07a1e5aa07a1e5aa07a1e5aa07a1e5aa07a1e5aa07a1e5aa07a1e5aa07a1e
JWT_EXPIRATION_MS=3600000
APP_UPLOADS_DIR=/app/uploads
SERVER_PORT=$BACKEND_PORT

# Frontend Configuration
VITE_API_URL=http://98.84.171.126:$BACKEND_PORT
EOF

log "Environment file created"

# Step 5: Build and run containers
log "Step 5: Building and running containers..."

# Make sure Docker is running
sudo systemctl start docker

# Build and start services
docker compose up -d --build

log "Containers started successfully"

# Step 6: Wait for services to be ready
log "Step 6: Waiting for services to be ready..."

# Wait for database
info "Waiting for database to be ready..."
timeout=60
while ! docker compose exec db mysqladmin ping -h localhost -u root -pZXCVbnm@123 --silent; do
    sleep 2
    timeout=$((timeout - 2))
    if [ $timeout -le 0 ]; then
        error "Database failed to start within 60 seconds"
        docker compose logs db
        exit 1
    fi
done
log "Database is ready"

# Wait for backend
info "Waiting for backend to be ready..."
timeout=120
while ! curl -sf http://localhost:$BACKEND_PORT/actuator/health > /dev/null 2>&1; do
    sleep 3
    timeout=$((timeout - 3))
    if [ $timeout -le 0 ]; then
        error "Backend failed to start within 120 seconds"
        docker compose logs backend
        exit 1
    fi
done
log "Backend is ready"

# Wait for frontend
info "Waiting for frontend to be ready..."
timeout=60
while ! curl -sf http://localhost:$FRONTEND_PORT > /dev/null 2>&1; do
    sleep 2
    timeout=$((timeout - 2))
    if [ $timeout -le 0 ]; then
        error "Frontend failed to start within 60 seconds"
        docker compose logs frontend
        exit 1
    fi
done
log "Frontend is ready"

# Step 7: Display status and access information
log "Step 7: Deployment completed successfully!"

echo ""
echo "=========================================="
echo "🚀 DEPLOYMENT SUCCESSFUL!"
echo "=========================================="
echo ""
echo "📊 Service Status:"
docker compose ps
echo ""
echo "🌐 Access URLs:"
echo "   Frontend: http://98.84.171.126:$FRONTEND_PORT"
echo "   Backend API: http://98.84.171.126:$BACKEND_PORT"
echo "   Backend Health: http://98.84.171.126:$BACKEND_PORT/actuator/health"
echo ""
echo "📝 Useful Commands:"
echo "   View logs: docker compose logs -f [service_name]"
echo "   Stop services: docker compose down"
echo "   Restart services: docker compose restart"
echo "   Update services: docker compose pull && docker compose up -d"
echo ""
echo "🔧 Configuration:"
echo "   Project directory: $(pwd)"
echo "   Environment file: $(pwd)/.env"
echo "   Docker Compose file: $(pwd)/docker-compose.yml"
echo ""
echo "⚠️  Important Notes:"
echo "   1. Make sure your AWS Security Group allows inbound traffic on ports $SSH_PORT, $BACKEND_PORT, and $FRONTEND_PORT"
echo "   2. Update GITHUB_REPO_URL in this script with your actual repository URL"
echo "   3. The frontend is configured to connect to the backend at http://98.84.171.126:$BACKEND_PORT"
echo ""

# Test endpoints
log "Testing endpoints..."
if curl -sf http://localhost:$BACKEND_PORT/actuator/health > /dev/null; then
    echo "✅ Backend health check: PASSED"
else
    echo "❌ Backend health check: FAILED"
fi

if curl -sf http://localhost:$FRONTEND_PORT > /dev/null; then
    echo "✅ Frontend accessibility: PASSED"
else
    echo "❌ Frontend accessibility: FAILED"
fi

echo ""
log "Deployment script completed!"
log "You can now access your application at: http://98.84.171.126:$FRONTEND_PORT"
