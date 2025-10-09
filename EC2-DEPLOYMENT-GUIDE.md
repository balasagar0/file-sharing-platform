# 🚀 Complete EC2 Deployment Guide for File Sharing Platform

## Your Project Details
- **Repository:** [https://github.com/balasagar0/file-sharing-platform.git](https://github.com/balasagar0/file-sharing-platform.git)
- **EC2 IP:** 98.84.171.126
- **OS:** Ubuntu 22.04
- **Target URLs:** 
  - Frontend: http://98.84.171.126:3000
  - Backend: http://98.84.171.126:8081

---

## Step 1: Configure AWS Security Group

### Option A: AWS Console (Recommended)
1. Go to [AWS EC2 Console](https://console.aws.amazon.com/ec2/)
2. Click "Security Groups" in the left sidebar
3. Find your EC2 instance's security group
4. Click "Edit inbound rules"
5. Add these rules:

| Type | Protocol | Port Range | Source | Description |
|------|----------|------------|--------|-------------|
| SSH | TCP | 22 | Your IP or 0.0.0.0/0 | SSH access |
| Custom TCP | TCP | 3000 | 0.0.0.0/0 | Frontend (React) |
| Custom TCP | TCP | 8081 | 0.0.0.0/0 | Backend (Spring Boot) |

6. Click "Save rules"

### Option B: AWS CLI
```bash
# Get your security group ID first
aws ec2 describe-instances --instance-ids i-YOUR_INSTANCE_ID --query 'Reservations[0].Instances[0].SecurityGroups[0].GroupId' --output text

# Add the rules (replace sg-xxxxxxxxx with your security group ID)
aws ec2 authorize-security-group-ingress --group-id sg-xxxxxxxxx --protocol tcp --port 22 --cidr 0.0.0.0/0
aws ec2 authorize-security-group-ingress --group-id sg-xxxxxxxxx --protocol tcp --port 3000 --cidr 0.0.0.0/0
aws ec2 authorize-security-group-ingress --group-id sg-xxxxxxxxx --protocol tcp --port 8081 --cidr 0.0.0.0/0
```

---

## Step 2: SSH into Your EC2 Instance

```bash
# Replace /path/to/your-key.pem with your actual key file path
ssh -i /path/to/your-key.pem ubuntu@98.84.171.126
```

---

## Step 3: Download and Run the Deployment Script

Once you're SSH'd into your EC2 instance, run these commands:

```bash
# Download the deployment script
curl -O https://raw.githubusercontent.com/balasagar0/file-sharing-platform/main/deploy-ec2.sh

# Make it executable
chmod +x deploy-ec2.sh

# Run the deployment script
bash deploy-ec2.sh
```

**The script will automatically:**
- ✅ Update Ubuntu system packages
- ✅ Install Docker and Docker Compose
- ✅ Configure firewall (UFW)
- ✅ Clone your repository
- ✅ Set up environment variables
- ✅ Build and run all containers
- ✅ Wait for services to be healthy
- ✅ Test all endpoints

---

## Step 4: Verify Deployment

After the script completes, test these URLs from your browser:

### 🌐 Frontend Application
```
http://98.84.171.126:3000
```

### 🔧 Backend API Health Check
```
http://98.84.171.126:8081/actuator/health
```

### 📊 Backend API Base
```
http://98.84.171.126:8081
```

---

## Step 5: Useful Commands (On EC2)

### Check Service Status
```bash
docker compose ps
```

### View Logs
```bash
# View all logs
docker compose logs -f

# View specific service logs
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f db
```

### Restart Services
```bash
docker compose restart
```

### Update Services
```bash
docker compose pull && docker compose up -d
```

### Stop Services
```bash
docker compose down
```

---

## Step 6: Troubleshooting

### If Frontend Can't Connect to Backend
The frontend is configured to connect to `http://98.84.171.126:8081`. If you see CORS errors or connection issues:

1. Check backend is running:
   ```bash
   curl http://localhost:8081/actuator/health
   ```

2. Check firewall:
   ```bash
   sudo ufw status
   ```

3. Check security group rules in AWS Console

### If Services Won't Start
```bash
# Check Docker status
sudo systemctl status docker

# Check container logs
docker compose logs backend
docker compose logs frontend
docker compose logs db

# Restart Docker if needed
sudo systemctl restart docker
```

### If Database Issues
```bash
# Check MySQL logs
docker compose logs db

# Test database connection
docker compose exec db mysql -u root -pZXCVbnm@123 -e "SHOW DATABASES;"
```

---

## 🎉 Success Checklist

- [ ] Security group allows ports 22, 3000, 8081
- [ ] SSH connection to EC2 works
- [ ] Deployment script runs without errors
- [ ] Frontend loads at http://98.84.171.126:3000
- [ ] Backend health check passes at http://98.84.171.126:8081/actuator/health
- [ ] You can register/login in the application
- [ ] File upload/download works

---

## 📞 Support

If you encounter any issues:

1. **Check the deployment script output** - it provides detailed logging
2. **Verify security group settings** - most issues are firewall-related
3. **Check service logs** using the commands above
4. **Ensure your EC2 instance has enough resources** (at least 2GB RAM recommended)

Your file sharing platform should now be live and accessible at **http://98.84.171.126:3000**! 🚀

