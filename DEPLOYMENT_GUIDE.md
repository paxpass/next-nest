# AWS EC2 Deployment Guide for BookSlate

## Prerequisites
- AWS Account
- GitHub Account
- Your application code pushed to GitHub

## Step 1: Launch EC2 Instance

1. **Login to AWS Console** and go to EC2 service

2. **Launch Instance:**
   - Click "Launch Instance"
   - Name: `bookslate-app`
   - AMI: Ubuntu Server 22.04 LTS
   - Instance Type: `t3.medium` (or `t2.medium` for basic usage)
   - Create a new key pair (save the .pem file securely)
   - Security Group: Create new with these rules:
     - SSH (22) - Your IP
     - HTTP (80) - Anywhere
     - HTTPS (443) - Anywhere  
     - Custom TCP (3000) - Anywhere (for API)

3. **Launch the instance** and note the Public IPv4 address

## Step 2: Connect to Your EC2 Instance

### Using SSH (if you have WSL or Git Bash):
```bash
chmod 400 your-key.pem
ssh -i your-key.pem ubuntu@YOUR_EC2_PUBLIC_IP
```

### Using PuTTY (Windows):
1. Convert .pem to .ppk using PuTTYgen
2. Connect using PuTTY with the .ppk key

## Step 3: Setup EC2 Instance

Once connected to your EC2 instance, run these commands:

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
sudo apt install docker.io -y
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -aG docker ubuntu

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Install Git
sudo apt install git -y

# Logout and login again for Docker permissions
exit
```

## Step 4: Clone Your Repository

After reconnecting to EC2:

```bash
# Clone your repository
git clone https://github.com/YOUR_USERNAME/bookslate.git
cd bookslate

# Set executable permissions
chmod +x deploy.sh
```

## Step 5: Setup Environment Variables

```bash
# Create production environment file
cp api/.env.production api/.env
cp web/.env.production web/.env.local

# Edit the files to replace YOUR_EC2_IP with actual IP
nano api/.env
nano web/.env.local

# Set deployment environment variables
export POSTGRES_PASSWORD="your-secure-database-password"
export SERVER_IP="YOUR_EC2_PUBLIC_IP"
```

## Step 6: First Deployment

```bash
# Run the deployment script
./deploy.sh
```

This will:
- Build your Docker images
- Start PostgreSQL, Backend, and Frontend services
- Make your app available at http://YOUR_EC2_PUBLIC_IP

## Step 7: Setup GitHub Actions (Automatic Deployments)

1. **Go to your GitHub repository** → Settings → Secrets and variables → Actions

2. **Add these secrets:**
   - `EC2_HOST`: Your EC2 public IP address
   - `EC2_SSH_KEY`: Content of your .pem key file (entire file)
   - `POSTGRES_PASSWORD`: Your secure database password

3. **Test the workflow:**
   - Make a change to your code
   - Push to main branch
   - Check Actions tab to see deployment progress

## Step 8: Configure Google OAuth (Important!)

1. **Go to Google Cloud Console**
2. **Navigate to:** APIs & Services → Credentials
3. **Edit your OAuth 2.0 client**
4. **Add to Authorized redirect URIs:**
   ```
   http://YOUR_EC2_PUBLIC_IP/auth/google/callback
   ```

## Step 9: Access Your Application

- **Frontend:** http://YOUR_EC2_PUBLIC_IP
- **Backend API:** http://YOUR_EC2_PUBLIC_IP:3000
- **Database:** Accessible only within Docker network

## Troubleshooting

### Check if services are running:
```bash
docker-compose ps
```

### View logs:
```bash
docker-compose logs -f frontend
docker-compose logs -f backend
docker-compose logs -f postgres
```

### Restart services:
```bash
docker-compose restart
```

### Check EC2 security group:
- Ensure ports 80 and 3000 are open to 0.0.0.0/0

## Security Improvements (Optional)

1. **Setup SSL Certificate:**
```bash
sudo apt install certbot nginx -y
# Follow Let's Encrypt setup for SSL
```

2. **Use RDS instead of containerized PostgreSQL**
3. **Setup CloudWatch monitoring**
4. **Use Application Load Balancer**

## Costs Estimation

- **t3.medium EC2**: ~$30/month
- **Data Transfer**: Usually minimal for small apps
- **Total**: ~$30-40/month

Your application will be live and automatically deploy when you push changes to GitHub!