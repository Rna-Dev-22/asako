<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>Modification de votre compte</title>
</head>
<body>
    <div class="header">
        <h2 style="margin: 0; color: #212529;">Modification de votre compte</h2>
    </div>

    <p>Bonjour <strong>{{ $user->first_name }}</strong>,</p>
    
    <p>Votre compte a été modifié {{ $projectName ? ' dans le projet "' . $projectName . '"' : '' }}.</p>
    
    <p><u>Voici le récapitulatif des modifications :</u></p>

    <div class="changes-list">
        @foreach($changes as $change)
            <div class="change-item">
                <span class="change-label">{{ $change['label'] }} :</span>
                
                @if(isset($change['old']) && isset($change['new']))
                    <div class="change-value">
                        <span style=" color: #dc3545; text-decoration: line-through;">{{ $change['old'] }}</span>
                        →
                        <span style="color: #28a745; font-weight: 500;"><strong>{{ $change['new'] }}</strong></span>
                    </div>
                @else
                    <div class="change-value new-value">
                        {{ $change['value'] }}
                    </div>
                @endif
            </div>
        @endforeach
    </div>

    <div class="footer">
        <p>Si vous n'êtes pas à l'origine de ces modifications ou si vous avez des questions, veuillez contacter votre administrateur.</p>
        <p style="margin: 0;">Cordialement,<br>Asako</p>
    </div>
</body>
</html>