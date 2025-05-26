<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Demande d'ajouter</title>
</head>
<body>
    <h1><strong>Objet: Asa'ko - Bienvenue dans {{ $project->name }}</strong></h1>
    <h3>Bonjour {{ $member->first_name }},</h3>
    <p>Je vous informe que vous avez été ajouté à l’équipe du projet {{ $project->name }}.</p><br>
    <p>Vos informations:</p><br>
    <ul>
        <li>Nom : {{ $member->first_name }} {{ $member->last_name }}</li>
        <li>Profil : {{ $profilName }}</li>
        <li>Poste(s) : {{ implode(', ', $roles) }}</li>
        <li>Téléphone :
            <?php
                $contacts = is_array($member['contact']) ? array_filter($member['contact']) : [$member['contact']];
                $contacts = array_map(function($c) {
                    return preg_replace('/[^\d+]/', '', $c);
                }, $contacts);
            ?>
            {{ count($contacts) > 0 ? implode(' ', $contacts) : 'Non renseigné' }}
        </li>
    </ul>
    <p>Vous pouvez définir votre mot de passe ici: <strong>mbola hovaina</strong></p>    
</body>
</html>