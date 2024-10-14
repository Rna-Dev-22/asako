<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Demande d'ajouter</title>
    <style>
        :root {
            --primary-color: #5E17EB;
        }

        .color-primary {
            color: var(--primary-color);
        }

    </style>
</head>
<body>
    <p>De: <strong>{{$mail}}</strong></p>
    <h3>Un utilisateur voudrait vous poser une question a propos de <span class='color-primary'>ASAKO</span></h3>
    {!! $question !!}
</body>
</html>