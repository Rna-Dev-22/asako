<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>Asa'ko - Modification de votre compte</title>
</head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f6f9; color: #333;">
    <div style="margin-left: 20px; background-color: #ffffff;">
        <!-- Header -->
        <div style="background-color: #4709c2; padding: 25px 40px; color: #ffffff; text-align: center;">
            <h2 style="font-size: 24px; font-weight: 600; letter-spacing: 0.5px;">
                Asa'ko - Modification de votre compte
            </h2>
        </div>

        <!-- Contenu principal -->
        <div>
            <p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
                Bonjour <strong style="color: #4709c2;">{{ $user->first_name }}</strong>,
            </p>
            
            <p style="font-size: 15px; line-height: 1.6; margin-bottom: 25px; color: #555;">
                Votre compte a été modifié{!! $projectName ? ' dans le projet " <strong>' . e($projectName) . '</strong> " ' : ' ' !!}.
            </p>
            
            <p style="font-size: 15px; font-weight: 600; color: #333; margin-bottom: 15px; border-bottom: 2px solid ##4709c2; padding-bottom: 8px;">
                Récapitulatif des modifications :
            </p>

            <!-- Liste des modifications -->
            @if(count($changes) > 0)
            <div style="background-color: #f8f9fa; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
                <div style="margin-bottom: 18px; padding: 15px; background-color: #ffffff; border-left: 4px solid #4709c2; border-radius: 6px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);">
                    @foreach($changes as $change)   
                            <div style="font-weight: 600; color: #333; margin-bottom: 8px; font-size: 14px;">
                                {{ $change['label'] }} :
                            </div>
                            
                            @if(isset($change['old']) && isset($change['new']))
                                <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap; font-size: 14px; margin-bottom: 8px">
                                    <span style="color: #dc3545; text-decoration: line-through; background-color: #ffe6e6; padding: 4px 10px; border-radius: 4px;">
                                        {{ $change['old'] }}
                                    </span>
                                    <span style="color: #4709c2; font-weight: 600; font-size: 16px;">→</span>
                                    <span style="color: #28a745; font-weight: 600; background-color: #e6f4ea; padding: 4px 10px; border-radius: 4px;">
                                        {{ $change['new'] }}
                                    </span>
                                </div>
                            @else
                                <div style="color: #28a745; font-weight: 500; background-color: #e6f4ea; padding: 8px 12px; border-radius: 4px; display: inline-block; font-size: 14px;">
                                    {{ $change['value'] }}
                                </div>
                            @endif
                    @endforeach
                </div>
            </div>
            @else
            <p style="font-size: 14px; color: #666; font-style: italic;">
                Aucune modification détectée.
            </p>
            @endif

            <!-- Avertissement -->
            <div style="background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; border-radius: 6px; margin-bottom: 25px;">
                <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #856404;">
                    ⚠️ Si vous n'êtes pas à l'origine de ces modifications ou si vous avez des questions, veuillez contacter votre administrateur.
                </p>
            </div>

            <p style="font-size: 15px; margin-bottom: 8px; color: #555;">
                Cordialement,<br>
                <strong style="color: #4709c2;">L'équipe Asa'ko</strong>
            </p>
        </div>

        <!-- Footer -->
        <div style="background-color: #4709c2; padding: 15px 15px; color: #fff;">
            <p style="margin: 0 0 12px 0; font-size: 14px; font-weight: 600; color: #e2e8f0;">
                Nous contacter :
            </p>
            <p style="margin: 0 0 8px 0; font-weight:300;font-size: 14px;">
                📧 <a href="mailto:contact@rna-dev.mg" style="text-decoration: none; color:#fff">contact@rna-dev.mg</a>
            </p>
            <p style="margin: 0; font-size: 14px; font-weight:300; color:#fff">
                📞 +261 34 61 112 63 / +261 32 69 864 11
            </p>
        </div>
    </div>
</body>
</html>