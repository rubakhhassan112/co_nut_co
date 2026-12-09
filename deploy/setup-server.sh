#!/usr/bin/env bash
# One-time VPS setup (Ubuntu 22.04/24.04). Run as root:  bash setup-server.sh
# DNS A records for conutandco.com, www, admin, api must already point to this VPS.
set -euo pipefail
DOMAIN=conutandco.com
EMAIL="${1:?usage: setup-server.sh you@email.com}"
APP=/var/www/conutandco

apt-get update
apt-get install -y nginx python3-venv python3-pip rsync certbot python3-certbot-nginx ufw postgresql postgresql-contrib

id deploy &>/dev/null || adduser --disabled-password --gecos "" deploy
mkdir -p $APP/store $APP/admin $APP/backend
chown -R deploy:www-data $APP
echo "deploy ALL=(root) NOPASSWD: /bin/systemctl restart conutandco, /bin/systemctl reload nginx" > /etc/sudoers.d/deploy
chmod 440 /etc/sudoers.d/deploy

# Backend env file (created once, never overwritten by CI)
if [ ! -f $APP/backend/.env ]; then
  # PostgreSQL role + database (password lives only in backend/.env)
  DBPASS=$(python3 -c 'import secrets;print(secrets.token_hex(24))')
  systemctl enable --now postgresql
  sudo -u postgres psql -v ON_ERROR_STOP=1 <<SQL
DO \$\$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='conutandco') THEN
    CREATE ROLE conutandco LOGIN PASSWORD '$DBPASS';
  ELSE
    ALTER ROLE conutandco PASSWORD '$DBPASS';
  END IF;
END \$\$;
SQL
  sudo -u postgres psql -tc "SELECT 1 FROM pg_database WHERE datname='conutandco'" | grep -q 1     || sudo -u postgres createdb -O conutandco conutandco
  cat > $APP/backend/.env <<ENV
DB_NAME=conutandco
DB_USER=conutandco
DB_PASSWORD=$DBPASS
DB_HOST=127.0.0.1
DJANGO_SECRET_KEY=$(python3 -c 'import secrets;print(secrets.token_urlsafe(64))')
DJANGO_DEBUG=False
DJANGO_ALLOWED_HOSTS=api.$DOMAIN
CORS_ALLOWED_ORIGINS=https://$DOMAIN,https://www.$DOMAIN,https://admin.$DOMAIN
CSRF_TRUSTED_ORIGINS=https://api.$DOMAIN,https://admin.$DOMAIN
ENV
  chown deploy:www-data $APP/backend/.env; chmod 640 $APP/backend/.env
fi

cp "$(dirname "$0")/nginx.conf" /etc/nginx/sites-available/conutandco
ln -sf /etc/nginx/sites-available/conutandco /etc/nginx/sites-enabled/conutandco
rm -f /etc/nginx/sites-enabled/default
cp "$(dirname "$0")/conutandco.service" /etc/systemd/system/conutandco.service
systemctl daemon-reload && systemctl enable conutandco
nginx -t && systemctl reload nginx

ufw allow OpenSSH && ufw allow 'Nginx Full' && ufw --force enable

certbot --nginx --non-interactive --agree-tos -m "$EMAIL" --redirect \
  -d $DOMAIN -d www.$DOMAIN -d admin.$DOMAIN -d api.$DOMAIN
echo "Server ready. Now push to main (or run the GitHub Action) to deploy."
