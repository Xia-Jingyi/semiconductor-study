#!/usr/bin/env bash
set -euo pipefail

# =====================================================================
# One-Click Deployment Script for Azure Ubuntu 24.04 (836 MiB RAM safe)
# Hosts: A (Study PWA) + B (Large Upload -> rclone Google Drive) + C (Dual Agent Console)
# =====================================================================

APP_DIR="${APP_DIR:-/opt/semiconductor-hub}"
REPO_URL="${REPO_URL:-https://github.com/Xia-Jingyi/semiconductor-study.git}"
SOURCE_BRANCH="${SOURCE_BRANCH:-study/quiz-review-1217}"
PAGES_BRANCH="${PAGES_BRANCH:-gh-pages}"
PORT="${PORT:-8080}"

die() { printf '部署失败：%s\n' "$*" >&2; exit 1; }
case "${1:-}" in
  '') dry_run=false ;;
  --dry-run) dry_run=true ;;
  -h|--help)
    echo '用法：SOURCE_BRANCH=... PAGES_BRANCH=... bash server/deploy.sh --dry-run'
    echo '默认源码分支 study/quiz-review-1217，静态分支 gh-pages。实际部署须指定 SOURCE_REV 和 PAGES_REV。'
    exit 0 ;;
  *) die '仅支持 --dry-run 或 --help' ;;
esac
[ "$#" -le 1 ] || die '仅支持一个参数'
command -v git >/dev/null || die '请先安装 Git'
git check-ref-format "refs/heads/$SOURCE_BRANCH" || die 'SOURCE_BRANCH 无效'
git check-ref-format "refs/heads/$PAGES_BRANCH" || die 'PAGES_BRANCH 无效'

# Capture both candidate trees before changing the target machine.
stage="$(mktemp -d)"
trap 'rm -rf -- "$stage"' EXIT
git init -q "$stage"
git -C "$stage" fetch -q --depth 1 --no-tags -- "$REPO_URL" \
  "+refs/heads/$SOURCE_BRANCH:refs/heads/release-source" \
  "+refs/heads/$PAGES_BRANCH:refs/heads/release-pages" || die '无法获取指定源码或静态分支'
source_rev="$(git -C "$stage" rev-parse release-source)"
pages_rev="$(git -C "$stage" rev-parse release-pages)"
source_entry="$(git -C "$stage" show release-source:server/index.mjs)" || die '源码缺少 server/index.mjs'
grep -Fq "app.get('/api/study'" <<<"$source_entry" &&
  grep -Fq "app.put('/api/study'" <<<"$source_entry" || die '源码分支缺少 GET/PUT /api/study'
for asset in index.html sw.js data/meta.json; do
  git -C "$stage" cat-file -e "release-pages:$asset" || die "静态分支缺少 $asset"
done
if [ -n "${SOURCE_REV:-}" ] && [ "$SOURCE_REV" != "$source_rev" ]; then die 'SOURCE_REV 与源码分支头不符'; fi
if [ -n "${PAGES_REV:-}" ] && [ "$PAGES_REV" != "$pages_rev" ]; then die 'PAGES_REV 与静态分支头不符'; fi
printf '源码 %s %s\n静态 %s %s\n' "$SOURCE_BRANCH" "$source_rev" "$PAGES_BRANCH" "$pages_rev"
if "$dry_run"; then
  echo '预检通过。请依据发布记录核对这两个提交来自同一次发布。'
  exit 0
fi
[ -n "${SOURCE_REV:-}" ] && [ -n "${PAGES_REV:-}" ] || die '核对发布记录后，显式设置两个完整提交 SHA'
if [ -d "$APP_DIR/.git" ]; then
  [ -z "$(git -C "$APP_DIR" status --porcelain --untracked-files=no)" ] || die '部署目录存在已跟踪文件改动'
fi
if [ -f "$APP_DIR/server/.env" ]; then
  # Use the first assignment, as the server does, and never print the value.
  awk '
    /^[[:space:]]*ADMIN_PASSWORD[[:space:]]*=/ {
      sub(/^[^=]*=[[:space:]]*/, "")
      sub(/[[:space:]]*$/, "")
      if ($0 ~ /^".*"$/ || $0 ~ /^\047.*\047$/) $0 = substr($0, 2, length($0) - 2)
      ready = ($0 ~ /[^[:space:]]/ && $0 != "change-me-strong-password")
      exit
    }
    END { exit !ready }
  ' "$APP_DIR/server/.env" || die '请为 server/.env 配置非空的自定义 ADMIN_PASSWORD'
fi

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
  git -C "$APP_DIR" init -q
fi
git -C "$APP_DIR" fetch -q --depth 1 --no-tags "$stage" refs/heads/release-source
git -C "$APP_DIR" switch --detach "$source_rev"

# Extract the prebuilt static tree before replacing the served files.
mkdir "$stage/dist"
git -C "$stage" archive release-pages | tar -xf - -C "$stage/dist"

echo "==> [4/6] Installing lightweight server dependencies (express + busboy)..."
cd "$APP_DIR/server"
npm install --omit=dev

echo "==> [5/6] Preparing .env configuration..."
if [ ! -f "$APP_DIR/server/.env" ]; then
  umask 077
  cp "$APP_DIR/server/.env.example" "$APP_DIR/server/.env"
  RAND_SECRET=$(openssl rand -hex 32)
  sed -i "s|^SESSION_SECRET=.*|SESSION_SECRET=${RAND_SECRET}|" "$APP_DIR/server/.env"
  sed -i "s|^PORT=.*|PORT=${PORT}|" "$APP_DIR/server/.env"
  sed -i "s|^CLI_WORKDIR=.*|CLI_WORKDIR=${HOME}|" "$APP_DIR/server/.env"
  die '已创建 server/.env。配置 ADMIN_PASSWORD、反向代理和所需引擎后重新执行'
fi

if [ -e "$APP_DIR/web/dist" ]; then mv -- "$APP_DIR/web/dist" "$stage/previous-dist"; fi
if ! mv -- "$stage/dist" "$APP_DIR/web/dist"; then
  if [ -d "$stage/previous-dist" ]; then mv -- "$stage/previous-dist" "$APP_DIR/web/dist"; fi
  die '无法替换静态文件'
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
sudo systemctl enable semiconductor-hub.service
sudo systemctl restart semiconductor-hub.service
sleep 2
sudo systemctl is-active --quiet semiconductor-hub.service || die '服务未启动，请查阅 systemd 日志并按清单回滚'
echo '服务已运行。请按 DEPLOYMENT-CHECKLIST.md 核验 HTTPS、鉴权和同步。'
