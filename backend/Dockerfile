# ------------------------------------------------------------------
#  Vijay Associates — PHP backend + admin panel (Railway / any Docker host)
#
#  Build context = this "backend" folder (Railway Root Directory: /backend).
#  Serves:  /api/…   /admin/…   /uploads/projects/…   /health.php
# ------------------------------------------------------------------
FROM php:8.3-apache

# PHP extensions: PDO MySQL for the database, OPcache for speed.
# (PDO itself, fileinfo, openssl, mbstring, json and session are already
#  compiled into the official image — installing PDO again only adds a
#  "Module already loaded" warning.)
RUN docker-php-ext-install pdo_mysql opcache \
    && php -m | grep -qi '^pdo_mysql$' \
    && a2enmod rewrite headers \
    && rm -rf /var/lib/apt/lists/*

# mod_php requires exactly ONE Apache MPM: prefork. Remove every other MPM
# so Apache cannot fail with "AH00534: More than one MPM loaded".
RUN rm -f /etc/apache2/mods-enabled/mpm_*.load /etc/apache2/mods-enabled/mpm_*.conf \
    && a2enmod mpm_prefork \
    && ls /etc/apache2/mods-enabled/ | grep '^mpm_' \
    && test "$(ls /etc/apache2/mods-enabled/ | grep -c '^mpm_.*\.load$')" = "1"

# Production PHP settings and the Apache site that listens on $PORT.
COPY docker/php-production.ini /usr/local/etc/php/conf.d/zz-vijay-production.ini
COPY docker/apache-site.conf /etc/apache2/sites-available/000-default.conf
COPY docker/entrypoint.sh /usr/local/bin/vijay-entrypoint
RUN sed -ri 's/^Listen 80$/Listen ${PORT}/' /etc/apache2/ports.conf \
    && sed -ri 's/^ServerTokens .*/ServerTokens Prod/; s/^ServerSignature .*/ServerSignature Off/' /etc/apache2/conf-available/security.conf \
    && chmod +x /usr/local/bin/vijay-entrypoint

# Application code (see .dockerignore for what is left out).
WORKDIR /var/www/html
COPY --chown=www-data:www-data . /var/www/html
RUN rm -rf /var/www/html/docker /var/www/html/Dockerfile /var/www/html/railway.json \
    && mkdir -p /var/www/html/uploads/projects \
    && chown -R www-data:www-data /var/www/html/uploads

# Railway provides PORT at runtime; 8080 is the fallback for local `docker run`.
ENV PORT=8080 \
    APP_ENV=production \
    AUTO_MIGRATE=1
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
    CMD php -r 'exit(@file_get_contents("http://127.0.0.1:" . getenv("PORT") . "/health.php") === false ? 1 : 0);'

ENTRYPOINT ["vijay-entrypoint"]
CMD ["apache2-foreground"]
