#!/bin/sh
# ------------------------------------------------------------------
#  Container start-up for the Vijay Associates backend
#   1. make sure the uploads folder (a Railway volume) is writable
#   2. create / upgrade the database tables (AUTO_MIGRATE=1)
#   3. start Apache on $PORT
# ------------------------------------------------------------------
set -e

PORT="${PORT:-8080}"
export PORT

UPLOADS=/var/www/html/uploads/projects
mkdir -p "$UPLOADS"
# A freshly mounted Railway volume belongs to root — give it to Apache's user.
chown -R www-data:www-data "$UPLOADS" 2>/dev/null || true

if [ "${AUTO_MIGRATE:-1}" = "1" ]; then
    echo "[startup] Preparing database tables…"
    attempt=1
    until php /var/www/html/database/install.php; do
        if [ "$attempt" -ge 10 ]; then
            echo "[startup] Database not reachable after $attempt attempts — starting Apache anyway (see /health.php)."
            break
        fi
        echo "[startup] Database not ready yet (attempt $attempt). Retrying in 3 seconds…"
        attempt=$((attempt + 1))
        sleep 3
    done
fi

# Guard: mod_php needs exactly one MPM (prefork). If anything re-enabled
# another MPM, switch it off before Apache starts.
for mpm in /etc/apache2/mods-enabled/mpm_*.load; do
    case "$mpm" in
        */mpm_prefork.load) ;;
        *) echo "[startup] Disabling extra Apache MPM: $(basename "$mpm")"
           rm -f "$mpm" "${mpm%.load}.conf" ;;
    esac
done
[ -e /etc/apache2/mods-enabled/mpm_prefork.load ] || a2enmod -q mpm_prefork

echo "[startup] Apache MPM: $(ls /etc/apache2/mods-enabled/ | grep '^mpm_.*\.load$' | tr '\n' ' ')"
echo "[startup] Starting Apache on port $PORT"
exec "$@"
