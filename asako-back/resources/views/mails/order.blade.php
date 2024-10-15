<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
</head>
<body>
    <h1>Nouvelle commande de l'offre <span style="color: 'blue'"><em>{{$offer->title}}</em></span></h1>

    <div>
        Voici les informations du demandeur
        <ul>
            <li><strong>Nom: </strong>{{ $userInfo['first_name'] }}</li>
            <li><strong>Prénom: </strong>{{ $userInfo['last_name'] }}</li>
            <li><strong>Mail: </strong>{{ $userInfo['mail'] }}</li>
            <li><strong>Téléphone: </strong>{{ $userInfo['phone'] }}</li>
            <li><strong>Address: </strong>{{ $userInfo['adress'] }}</li>
        </ul>
    </div>
</body>
</html>