# Production image for the CodeIgniter API (used for the Railway deployment).
# Configuration comes from environment variables; see the "Deployment"
# section of the root README for the list.

FROM composer:2 AS vendor
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --optimize-autoloader --ignore-platform-reqs

FROM php:8.2-apache

RUN apt-get update \
    && apt-get install -y --no-install-recommends libicu-dev \
    && docker-php-ext-install intl mysqli \
    && a2enmod rewrite \
    && rm -rf /var/lib/apt/lists/*

# Serve only the public/ folder and let its .htaccess route requests to index.php.
ENV APACHE_DOCUMENT_ROOT=/var/www/html/public
RUN sed -ri 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf \
    && sed -ri '/<Directory \/var\/www\/>/,/<\/Directory>/ s/AllowOverride None/AllowOverride All/' /etc/apache2/apache2.conf

WORKDIR /var/www/html
COPY . .
COPY --from=vendor /app/vendor ./vendor
RUN chown -R www-data:www-data writable

ENV CI_ENVIRONMENT=production

# The start script listens on the platform's PORT, applies migrations, inserts
# the sample users and then runs Apache. CRs are stripped in case the file was
# checked out with Windows line endings.
COPY docker/start.sh /usr/local/bin/start.sh
RUN sed -i 's/\r$//' /usr/local/bin/start.sh && chmod +x /usr/local/bin/start.sh

CMD ["/bin/sh", "/usr/local/bin/start.sh"]
