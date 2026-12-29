# Contabo VPS Deployment Guide (No Docker — GitHub Actions + PM2 + Nginx)

This guide sets up automated **CI/CD** to your Contabo Ubuntu VPS using **GitHub Actions**, **PM2**, **PostgreSQL 16**, and **Nginx** — with **no Docker required**.

## How the Pipeline Works
- **CI (`.github/workflows/ci.yml`):** Runs automatically on pushes to `main` and `pre-dev(*)` branches and on PRs to `main`. Checks Prisma generation, TypeScript (`typecheck`), and `next build`.
- **CD (`.github/workflows/deploy.yml`):** Runs on pushes to `main` (or manually via **Actions → CD - Deploy to Contabo VPS → Run workflow**).
  1. Builds the Next.js standalone bundle on GitHub Actions (saves RAM/CPU on Contabo).
  2. Uploads `release.tar.gz` over SSH/SCP to `$CONTABO_APP_DIR/tmp`.
  3. Links persistent `shared/.env` and `shared/uploads`.
  4. Runs `prisma migrate deploy` when `prisma/migrations` exists.
  5. Atomically switches the `current` symlink and reloads PM2 (`ecosystem.config.cjs`).
  6. Checks `http://127.0.0.1:3000/api/health` and **automatically rolls back** to the previous release if it fails.
  7. Keeps the 3 newest releases and prunes older ones.

---

## 1. One-Time Contabo VPS Setup

SSH into your Contabo VPS (Ubuntu 22.04/24.04) and install Node.js 22, PM2, PostgreSQL, Nginx, and Certbot:

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git nginx postgresql postgresql-contrib certbot python3-certbot-nginx

# Install Node.js 22 LTS
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 globally
sudo npm install -g pm2
```

### Create the deploy directory structure
```bash
sudo mkdir -p /var/www/jobdispatch/{releases,shared/uploads/logos,tmp}
sudo chown -R $USER:$USER /var/www/jobdispatch
```

### Create the PostgreSQL database & user
```bash
sudo -u postgres psql
```
Inside `psql`:
```sql
CREATE USER jobportal WITH PASSWORD 'REPLACE_WITH_STRONG_PASSWORD';
CREATE DATABASE jobportal OWNER jobportal;
\q
```

### Create the production `.env` file on Contabo
```bash
nano /var/www/jobdispatch/shared/.env
```
Paste (replace placeholder values):
```env
NEXT_PUBLIC_APP_URL="https://your-domain.com"
NEXT_PUBLIC_SITE_NAME="JobDispatch"
USE_MOCK_DATA="false"

DATABASE_URL="postgresql://jobportal:REPLACE_WITH_STRONG_PASSWORD@127.0.0.1:5432/jobportal?schema=public"
DIRECT_URL="postgresql://jobportal:REPLACE_WITH_STRONG_PASSWORD@127.0.0.1:5432/jobportal?schema=public"

# Generate with: openssl rand -base64 32
AUTH_SECRET="REPLACE_WITH_32_PLUS_CHAR_RANDOM_SECRET"
AUTH_URL="https://your-domain.com"
AUTH_TRUST_HOST="true"

STORAGE_DRIVER="local"
```
Lock down permissions:
```bash
chmod 600 /var/www/jobdispatch/shared/.env
```

### Configure Nginx & HTTPS
Copy [contabo.nginx.conf](../nginx/contabo.nginx.conf) to `/etc/nginx/sites-available/jobdispatch`, replace `your-domain.com` with your real domain, then enable it:
```bash
sudo ln -s /etc/nginx/sites-available/jobdispatch /etc/nginx/sites-enabled/jobdispatch
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx

# Free SSL certificate (once DNS A record points to your Contabo IP)
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

### Enable PM2 startup on reboot
```bash
pm2 startup
# Run the sudo command PM2 prints out
```

---

## 2. Generate a Deploy SSH Key

On your VPS (or locally), create a dedicated key pair for GitHub Actions:
```bash
ssh-keygen -t ed25519 -C "github-actions-contabo" -f ~/.ssh/github_deploy -N ""
cat ~/.ssh/github_deploy.pub >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
cat ~/.ssh/github_deploy   # Copy this private key for GitHub Secrets
```

---

## 3. Add GitHub Repository Secrets & Variables

Go to **GitHub → `MiniduOshan/job-portal` → Settings → Secrets and variables → Actions**.

### Secrets (Required)
| Secret | Value |
|---|---|
| `CONTABO_HOST` | Your Contabo VPS IP address |
| `CONTABO_USER` | SSH username (e.g., `deploy` or `root`) |
| `CONTABO_SSH_KEY` | Full contents of `~/.ssh/github_deploy` private key |
| `CONTABO_PORT` | SSH port (usually `22`) |
| `CONTABO_APP_DIR` | `/var/www/jobdispatch` |

### Variables (Optional, recommended)
| Variable | Value |
|---|---|
| `NEXT_PUBLIC_APP_URL` | `https://your-domain.com` |
| `NEXT_PUBLIC_SITE_NAME` | `JobDispatch` |

*(If you don't create `production` environment protection rules, GitHub creates the environment automatically on first deploy.)*

---

## 4. First-Time Database Push & Seed

After creating `shared/.env` and running your first deploy:
```bash
cd /var/www/jobdispatch/current
set -a && source .env && set +a
npx --yes prisma@6.19.3 db push
```
*(For ongoing deploys, commit proper migrations with `npx prisma migrate dev --name <name>` so CD runs `prisma migrate deploy` automatically.)*

## 5. Manual Rollback (If Needed)
```bash
ls -lt /var/www/jobdispatch/releases
ln -sfn /var/www/jobdispatch/releases/<PREVIOUS_SHA> /var/www/jobdispatch/current
cd /var/www/jobdispatch/current && pm2 startOrReload ecosystem.config.cjs --update-env && pm2 save
```
