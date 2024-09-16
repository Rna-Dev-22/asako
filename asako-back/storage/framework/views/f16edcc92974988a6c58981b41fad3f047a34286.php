<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Demande d'ajouter</title>
</head>
<body>
    <h1><?php echo e($sender->first_name); ?> vous invite à rejoindre le projet <?php echo e($project->name); ?>: </h1>
    <h3>Poste:</h3>
    <p> Veuillez cliquez <a href="http://127.0.0.1:3225/members/define-password/<?php echo e($token); ?>" target="_blank" rel="noopener noreferrer">ici</a> pour définir un mot de passe </p>
</body>
</html><?php /**PATH /var/www/html/resources/views/mails/member-added.blade.php ENDPATH**/ ?>