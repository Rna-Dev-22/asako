<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>Mail</title>
</head>
<body>
    <p>Bonjour {{ $user->first_name }},</p>
    <p>Votre statut a été modifié : <strong>{{ $newStatus ? 'Actif' : 'Inactif' }}</strong>.</p>
</body>
</html>
