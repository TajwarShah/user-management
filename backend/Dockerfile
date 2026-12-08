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

# The platform provides PORT. On start: listen on it, apply migrations,
# insert the sample users (the seeder skips rows that already exist), then serve.
CMD ["sh", "-c", "sed -ri \"s/^Listen 80$/Listen ${PORT:-80}/\" /etc/apache2/ports.conf && sed -ri \"s/<VirtualHost \*:80>/<VirtualHost *:${PORT:-80}>/\" /etc/apache2/sites-available/000-default.conf && php spark migrate && php spark db:seed UserSeeder && exec apache2-foreground"]
