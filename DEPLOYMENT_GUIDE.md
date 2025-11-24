# BookSlate Deployment Guide

## Quick Setup on AWS EC2

### 1. Launch EC2 Instance
- AMI: Ubuntu Server 22.04 LTS
- Instance Type: t3.medium
- Security Group: Allow ports 22 (SSH), 80 (HTTP), 3000 (API)
- Save your key pair (.pem file)

### 2. Connect and Setup
```bash
ssh -i your-key.pem ubuntu@YOUR_EC2_IP

sudo apt update && sudo apt upgrade -y
sudo apt install docker.io docker-compose git -y
sudo systemctl start docker
sudo usermod -aG docker ubuntu

exit
```

### 3. Deploy Application
```bash
git clone https://github.com/emiedonmokumo/next-nest.git
cd next-nest

export POSTGRES_PASSWORD="your-secure-password"
export SERVER_IP="YOUR_EC2_IP"

chmod +x deploy.sh
./deploy.sh
```

### 4. Configure Google OAuth
Add to Google Cloud Console OAuth redirect URIs:
```
http://YOUR_EC2_IP/auth/google/callback
```

## Access Your App
- **Frontend:** http://YOUR_EC2_IP
- **API:** http://YOUR_EC2_IP:3000

## Troubleshooting
```bash
sudo docker-compose ps

sudo docker-compose logs
```

That's it! 🚀