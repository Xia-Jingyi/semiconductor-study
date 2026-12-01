#!/usr/bin/env bash
set -euo pipefail

# =====================================================================
# One-Click Deployment Script for Azure Ubuntu 24.04 (836 MiB RAM safe)
# Hosts: A (Study PWA) + B (Large Upload -> rclone Google Drive) + C (Dual Agent Console)
# =====================================================================

APP_DIR="${APP_DIR:-/opt/semiconductor-hub}"
REPO_URL="${REPO_URL:-https://github.com/Xia-Jingyi/semiconductor-study.git}"
PORT="${PORT:-8080}"

echo "==> [1/6] Checking Swap (important for 836 MiB RAM VMs)..."
if ! swapon --show | grep -q '/swapfile'; then
  echo "    Creating 2 GB /swapfile..."
  sudo fallocate -l 2G /swapfile || sudo dd if=/dev/zero of=/swapfile bs=1M count=2048
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
else
  echo "    Swap already active."
fi

echo "==> [2/6] Installing Node.js 22, git, curl, rclone..."
sudo apt-get update -qq
sudo apt-get install -y -qq git curl unzip rclone
if ! command -v node >/dev/null 2>&1 || [ "$(node -v | cut -d. -f1 | tr -d v)" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt-get install -y -qq nodejs
fi
echo "    Node: $(node -v) | rclone: $(rclone version | head -n1)"

echo "==> [3/6] Fetching repository & prebuilt web/dist (zero RAM build on VM)..."
sudo mkdir -p "$APP_DIR" /var/lib/semiconductor-hub/uploads
sudo chown -R "$USER:$USER" "$APP_DIR" /var/lib/semiconductor-hub

if [ ! -d "$APP_DIR/.git" ]; then
  git clone --depth 1 -b main "$REPO_URL" "$APP_DIR"
else
  git -C "$APP_DIR" fetch origin main
  git -C "$APP_DIR" reset --hard origin/main
fi

# Fetch prebuilt static site from gh-pages branch into web/dist (avoids running vite build on 836MB RAM)
rm -rf "$APP_DIR/web/dist"
git clone --depth 1 -b gh-pages "$REPO_URL" "$APP_DIR/web/dist"
rm -rf "$APP_DIR/web/dist/.git"

echo "==> [4/6] Installing lightweight server dependencies (express + busboy)..."
cd "$APP_DIR/server"
npm install --omit=dev

echo "==> [5/6] Preparing .env configuration..."
if [ ! -f "$APP_DIR/server/.env" ]; then
  cp "$APP_DIR/server/.env.example" "$APP_DIR/server/.env"
  RAND_SECRET=$(openssl rand -hex 32)
  sed -i "s|^SESSION_SECRET=.*|SESSION_SECRET=${RAND_SECRET}|" "$APP_DIR/server/.env"
  sed -i "s|^PORT=.*|PORT=${PORT}|" "$APP_DIR/server/.env"
  sed -i "s|^CLI_WORKDIR=.*|CLI_WORKDIR=${HOME}|" "$APP_DIR/server/.env"
  echo "    Created $APP_DIR/server/.env (IMPORTANT: set ADMIN_PASSWORD and LLM_API_KEY!)"
fi

echo "==> [6/6] Installing systemd service (MemoryMax=384M)..."
sudo tee /etc/systemd/system/semiconductor-hub.service >/dev/null <<EOF
[Unit]
Description=Semiconductor Study PWA + Upload Relay + Agent Console
After=network.target

[Service]
Type=simple
User=${USER}
WorkingDirectory=${APP_DIR}/server
ExecStart=$(command -v node) ${APP_DIR}/server/index.mjs
Restart=always
RestartSec=3
MemoryMax=384M
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable --now semiconductor-hub.service
sleep 2
sudo systemctl status semiconductor-hub.service --no-pager -l || true

PUB_IP=$(curl -s --max-time 4 https://api.ipify.org || echo "<YOUR_SERVER_IP>")
echo ""
echo "====================================================================="
echo "Deployment complete!"
echo "1. Open Azure Portal -> VM -> Networking -> Inbound rules: allow TCP ${PORT}"
echo "2. Edit $APP_DIR/server/.env to set ADMIN_PASSWORD (and optional LLM_API_KEY)"
echo "   Then run: sudo systemctl restart semiconductor-hub"
echo "3. Bind Google Drive once: rclone config  (create remote named: gdrive)"
echo "4. Visit: http://${PUB_IP}:${PORT}/"
echo "====================================================================="
