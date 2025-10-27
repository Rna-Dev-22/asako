<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Demande d'ajouter</title>
</head>
<body>
    <h1><strong>Objet: Asa'ko - Bienvenue dans {{ $project->name }}</strong></h1>
    <p>Bonjour {{ $member->first_name }},<p><br>
    <p>Je vous informe que vous avez été ajouté à l’équipe du projet <strong>{{ $project->name }}</strong>.</p>
    <p><a href="{{ $base_url }}" style="color: #0000EE;"><i><u>Cliquez ici pour accéder au site web</u></i></a></p>
    <p>Vos informations:</p>
    <ul>
        <li>Nom : <strong>{{ $member->first_name }} {{ $member->last_name }}</strong></li>
        <li>Profil : <strong>{{ $profilName }}</strong></li>
        <li>Poste(s) : <strong>{{ implode(', ', $roles) }}</strong></li>
        <li>Téléphone : <strong>{{ $contact }}</strong></li>
    </ul>
    <p>Vous pouvez définir votre mot de passe ici: 
        <span><a href="{{ $resetLink }}" style="color: #0000EE;" >Définir mon mot de passe</a></span>
        <p>Ce lien est valable pendant 24 heures pour raisons de securité</p>
    </p><br>
    <p>Cordialement,</p>
    <p>Rna Dev<br>
    <a href="https://rna-dev.mg/" style="color: #0000EE;">rna-dev.mg</a><br>
    <a href="mailto:rnadev22@gmail.com">rnadev22@gmail.com</a></p>
</body>
</html>