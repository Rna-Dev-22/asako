# Utiliser l'image officielle PHP avec Apache
FROM php:8.1-apache

# Installer les extensions PHP nécessaires
RUN apt-get update && apt-get install -y \
    build-essential \
    libzip-dev \
    zip \
    unzip \
    && docker-php-ext-install zip pdo_mysql

# Installer Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Copier le fichier de configuration dans le conteneur
COPY ./000-default.conf /etc/apache2/sites-available/000-default.conf

RUN a2enmod rewrite

# Copier le code de l'application dans le conteneur
COPY . /var/www/html

# Copy existing application directory permissions
COPY --chown=www-data:www-data . /var/www/html

# Set permissions
RUN chown -R www-data:www-data /var/www/html/storage /var/www/html/storage/framework/views /var/www/html/bootstrap/cache
RUN chmod -R 775 /var/www/html/storage /var/www/html/storage/framework/views /var/www/html/bootstrap/cache

# Définir la variable d'environnement pour autoriser Composer à s'exécuter en tant que superutilisateur
ENV COMPOSER_ALLOW_SUPERUSER=1

# Installer les dépendances de Laravel
RUN composer install

# Définir les permissions correctes pour le stockage et le cache

# EXPOSE 9000
# CMD ["php-fpm"]

# Exposer le port 80 pour Apache
EXPOSE 80

# Démarrer Apache en mode foreground
CMD ["apache2-foreground"]
