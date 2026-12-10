# Utiliser l'image officielle PHP avec Apache
FROM php:8.1-apache

# Installer les extensions PHP nécessaires + OpenSSL
RUN apt-get update && apt-get install -y \
    build-essential \
    libzip-dev \
    zip \
    unzip \
    openssl \
    libfreetype6-dev \
    libjpeg62-turbo-dev \
    libpng-dev \
    && docker-php-ext-install zip pdo_mysql gd \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Créer les certificats SSL pour le développement local
RUN mkdir -p /etc/apache2/certs \
    && openssl req -x509 -nodes -days 365 \
    -newkey rsa:2048 \
    -keyout /etc/apache2/certs/local.key \
    -out /etc/apache2/certs/local.crt \
    -subj "/CN=asako-local.mg" \
    -addext "subjectAltName=DNS:asako-local.mg"

# Installer Composer (depuis l'image officielle)
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Copier les configurations Apache
COPY ./000-default.conf /etc/apache2/sites-available/000-default.conf
COPY ./default-ssl.conf /etc/apache2/sites-available/default-ssl.conf

# Activer les modules Apache nécessaires
RUN a2enmod rewrite \
    && a2enmod ssl

# Activer le site SSL
RUN a2ensite default-ssl.conf

# Copier le code de l'application avec les bons droits
COPY --chown=www-data:www-data . /var/www/html

# Définir les permissions pour Laravel
RUN chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache \
    && chmod -R 775 /var/www/html/storage /var/www/html/bootstrap/cache

# Définir la variable d'environnement pour autoriser Composer à s'exécuter en tant que superutilisateur
ENV COMPOSER_ALLOW_SUPERUSER=1

# Installer les dépendances Laravel
RUN composer install --no-interaction --optimize-autoloader

# Exposer les ports 80 (HTTP) et 443 (HTTPS)
EXPOSE 80 443

# Démarrer Apache en mode foreground
CMD ["apache2-foreground"]
