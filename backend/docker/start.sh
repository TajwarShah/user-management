#!/bin/sh
# Container start command: make Apache listen on the platform's PORT,
# bring the database up to date, then serve the API.
set -e

PORT="${PORT:-8080}"

sed -ri "s/^Listen [0-9]+$/Listen ${PORT}/" /etc/apache2/ports.conf
sed -ri "s/<VirtualHost \*:[0-9]+>/<VirtualHost *:${PORT}>/" /etc/apache2/sites-available/000-default.conf

php spark migrate
# The seeder skips users that already exist, so it is safe on every start.
php spark db:seed UserSeeder

exec apache2-foreground
