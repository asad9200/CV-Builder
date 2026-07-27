#!/usr/bin/env bash
set -e
export PORT="${PORT:-8000}"
php -v
composer install --no-interaction --prefer-dist
php -r "file_exists('.env') || copy('.env.example', '.env');"
php artisan key:generate --force
php artisan migrate --force
php artisan config:clear
php artisan serve --host=0.0.0.0 --port="$PORT"
