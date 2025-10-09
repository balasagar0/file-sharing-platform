# AWS Security Group Setup for File Sharing Application

## Required Security Group Rules

Your EC2 instance needs the following inbound rules in its security group:

| Type | Protocol | Port Range | Source | Description |
|------|----------|------------|--------|-------------|
| SSH | TCP | 22 | Your IP or 0.0.0.0/0 | SSH access |
| Custom TCP | TCP | 3000 | 0.0.0.0/0 | Frontend (React) |
| Custom TCP | TCP | 8081 | 0.0.0.0/0 | Backend (Spring Boot) |
| Custom TCP | TCP | 3307 | 0.0.0.0/0 | MySQL (optional, for external access) |

## How to Configure Security Group

### Option 1: AWS Console
1. Go to EC2 Dashboard → Security Groups
2. Find your instance's security group
3. Click "Edit inbound rules"
4. Add the rules above
5. Save changes

### Option 2: AWS CLI
```bash
# Get your security group ID
aws ec2 describe-instances --instance-ids i-YOUR_INSTANCE_ID --query 'Reservations[0].Instances[0].SecurityGroups[0].GroupId' --output text

# Add rules (replace sg-xxxxxxxxx with your security group ID)
aws ec2 authorize-security-group-ingress --group-id sg-xxxxxxxxx --protocol tcp --port 22 --cidr 0.0.0.0/0
aws ec2 authorize-security-group-ingress --group-id sg-xxxxxxxxx --protocol tcp --port 3000 --cidr 0.0.0.0/0
aws ec2 authorize-security-group-ingress --group-id sg-xxxxxxxxx --protocol tcp --port 8081 --cidr 0.0.0.0/0
aws ec2 authorize-security-group-ingress --group-id sg-xxxxxxxxx --protocol tcp --port 3307 --cidr 0.0.0.0/0
```

## Quick Test Commands

After running the deployment script, test from your local machine:

```bash
# Test backend health
curl http://98.84.171.126:8081/actuator/health

# Test frontend
curl -I http://98.84.171.126:3000

# Open in browser
open http://98.84.171.126:3000  # macOS
start http://98.84.171.126:3000  # Windows
xdg-open http://98.84.171.126:3000  # Linux
```

