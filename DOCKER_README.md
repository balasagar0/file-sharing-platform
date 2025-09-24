# Docker Setup for Full-Stack File Sharing Application

This project includes a complete Docker setup for a full-stack file sharing application with Spring Boot backend, React frontend, and MySQL database.

## Architecture

- **Frontend**: React (Vite) application running on port 3000
- **Backend**: Spring Boot application running on port 8081
- **Database**: MySQL 8.0 running on port 3306

## Prerequisites

- Docker and Docker Compose installed on your system
- At least 4GB of available RAM
- Ports 3000, 8081, and 3306 available on your system

## Quick Start

1. **Clone and navigate to the project directory**
   ```bash
   cd "D:\CICD Devops\SDC Project"
   ```

2. **Start all services**
   ```bash
   docker-compose up -d
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8081
   - Database: localhost:3306

## Services Configuration

### MySQL Database
- **Database Name**: filesharing
- **Username**: root
- **Password**: ZXCVbnm@123
- **Port**: 3306
- **Data Persistence**: Yes (via Docker volume)

### Spring Boot Backend
- **Port**: 8081
- **Database Connection**: Automatically configured to connect to MySQL
- **File Uploads**: Stored in Docker volume for persistence
- **Health Check**: Available at `/actuator/health`

### React Frontend
- **Port**: 3000
- **API Connection**: Configured to connect to backend at http://localhost:8081
- **Build**: Optimized production build with Nginx

## Docker Commands

### Start Services
```bash
# Start all services in detached mode
docker-compose up -d

# Start with logs
docker-compose up

# Start specific service
docker-compose up -d backend
```

### Stop Services
```bash
# Stop all services
docker-compose down

# Stop and remove volumes (WARNING: This will delete all data)
docker-compose down -v
```

### View Logs
```bash
# View all logs
docker-compose logs

# View specific service logs
docker-compose logs backend
docker-compose logs frontend
docker-compose logs db

# Follow logs in real-time
docker-compose logs -f backend
```

### Rebuild Services
```bash
# Rebuild and start
docker-compose up --build

# Rebuild specific service
docker-compose up --build backend
```

## Development

### Backend Development
- The backend is built from the `./backend/demo` directory
- Uses OpenJDK 21
- Maven wrapper is included for dependency management
- Health checks ensure the service is ready before frontend starts

### Frontend Development
- The frontend is built from the `./frontend` directory
- Uses Node.js 18 for building
- Nginx serves the production build
- Environment variables can be configured in docker-compose.yml

## Data Persistence

- **MySQL Data**: Stored in `mysql_data` Docker volume
- **File Uploads**: Stored in `uploads_data` Docker volume
- **Data Location**: Docker manages volumes automatically

## Network Configuration

All services communicate through the `filesharing-network` bridge network:
- Frontend can reach backend at `http://backend:8081`
- Backend can reach database at `db:3306`
- External access through localhost ports

## Troubleshooting

### Common Issues

1. **Port conflicts**: Ensure ports 3000, 8081, and 3306 are available
2. **Database connection**: Wait for MySQL to be fully ready (health checks handle this)
3. **Build failures**: Check Docker logs for specific error messages

### Health Checks

- **Database**: MySQL ping test
- **Backend**: HTTP health check at `/actuator/health`
- **Frontend**: Nginx serving static files

### Reset Everything
```bash
# Stop all services and remove volumes
docker-compose down -v

# Remove all images (optional)
docker-compose down --rmi all

# Start fresh
docker-compose up --build
```

## Environment Variables

Key environment variables in docker-compose.yml:

### Backend
- `SPRING_DATASOURCE_URL`: Database connection string
- `SPRING_DATASOURCE_USERNAME`: Database username
- `SPRING_DATASOURCE_PASSWORD`: Database password
- `JWT_SECRET`: JWT signing secret
- `APP_UPLOADS_DIR`: File upload directory

### Frontend
- `VITE_API_URL`: Backend API URL

## Production Considerations

For production deployment:
1. Change default passwords
2. Use environment files for sensitive data
3. Configure proper SSL/TLS certificates
4. Set up proper backup strategies for volumes
5. Use Docker secrets for sensitive information
