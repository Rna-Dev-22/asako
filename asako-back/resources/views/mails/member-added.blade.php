<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>Asa'ko - Bienvenue dans {{ $project->name }}</title>
</head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f6f9; color: #333; margin: 0; padding: 0;">
    
    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout: fixed;">
        <tr>
            <td align="center" style="padding: 20px 0;">
                <table border="0" cellpadding="0" cellspacing="0" width="800"
                       style="max-width: 800px; background-color: white; border-radius: 8px; border-top: 5px solid #4709c2; box-shadow: 0 0 10px rgba(0, 0, 0, 0.1); margin: 0 auto; overflow: hidden;">
                    <tr>
                        <td style="background-color: #4709c2; padding: 25px 40px; color: #ffffff; text-align: center;">
                            <h2 style="font-size: 24px; font-weight: 600; letter-spacing: 0.5px; margin: 0;">
                                Asa'ko - Bienvenue dans {{ $project->name }}
                            </h2>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 30px 40px; line-height: 1.6;">
                            <p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
                                Bonjour <strong style="color: #4709c2;">{{ $member->first_name }}</strong>,
                            </p>
                            
                            <p style="font-size: 15px; line-height: 1.6; margin-bottom: 25px; color: #555;">
                                Je vous informe que vous avez été ajouté à l'équipe du projet <strong>"{{ $project->name }}"</strong>.
                            </p>
                            
                            <div style="background-color: #f8f9fa; border: 1px solid #dee2e6; padding: 15px; border-radius: 6px; margin-bottom: 25px; text-align: center;">
                                <p style="margin: 0 0 10px 0; font-size: 14px; color: #555;">
                                    Accéder à la plateforme Asa'ko :
                                </p>
                                <a href="{{ $base_url }}" style="display: inline-block; color: #0000EE; font-weight: 600; text-decoration: underline; font-size: 15px;">
                                    Cliquez ici pour accéder au site web   
                                </a>
                            </div>

                            <p style="font-size: 15px; font-weight: 600; color: #333; margin-bottom: 15px; border-bottom: 2px solid #4709c2; padding-bottom: 8px;">
                                Vos informations :
                            </p>

                            <div style="background-color: #f8f9fa; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
                                <div style="margin-bottom: 18px; padding: 15px; background-color: #ffffff; border-left: 4px solid #4709c2; border-radius: 6px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);">
                                    
                                    <div style="margin-bottom: 15px;">
                                        <div style="font-weight: 600; color: #333; margin-bottom: 8px; font-size: 14px;">Nom :</div>
                                        <div style="color: #4709c2; font-weight: 500; background-color: #e6f4ea; padding: 8px 12px; border-radius: 4px; display: inline-block; font-size: 14px;">{{ $member->first_name }} {{ $member->last_name }}</div>
                                    </div>

                                    <div style="margin-bottom: 15px;">
                                        <div style="font-weight: 600; color: #333; margin-bottom: 8px; font-size: 14px;">Profil :</div>
                                        <div style="color: #4709c2; font-weight: 500; background-color: #e6f4ea; padding: 8px 12px; border-radius: 4px; display: inline-block; font-size: 14px;">{{ $profilName }}</div>
                                    </div>

                                    <div style="margin-bottom: 15px;">
                                        <div style="font-weight: 600; color: #333; margin-bottom: 8px; font-size: 14px;">Poste(s) :</div>
                                        <div style="color: #4709c2; font-weight: 500; background-color: #e6f4ea; padding: 8px 12px; border-radius: 4px; display: inline-block; font-size: 14px;">{{ implode(', ', $roles) }}</div>
                                    </div>

                                    <div style="margin-bottom: 0;">
                                        <div style="font-weight: 600; color: #333; margin-bottom: 8px; font-size: 14px;">Téléphone :</div>
                                        <div style="color: #4709c2; font-weight: 500; background-color: #e6f4ea; padding: 8px 12px; border-radius: 4px; display: inline-block; font-size: 14px;">{{ $contact }}</div>
                                    </div>

                                </div>
                            </div>

                            <div style="background-color: #e7f3ff; border-left: 4px solid #0066cc; padding: 20px; border-radius: 6px; margin-bottom: 25px;">
                                <p style="margin: 0 0 12px 0; font-size: 15px; font-weight: 600; color: #333;">
                                    🔐 Définissez votre mot de passe
                                </p>
                                <p style="margin: 0 0 15px 0; font-size: 14px; line-height: 1.6; color: #555;">
                                    Pour accéder à la plateforme, vous devez d'abord définir votre mot de passe :
                                </p>
                                <a href="{{ $resetLink }}" style="display: inline-block; background-color: #4709c2; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 14px; margin-bottom: 12px;">
                                    Définir mon mot de passe
                                </a>
                                <p style="margin: 0; font-size: 13px; color: #666; font-style: italic;">
                                    ⏱️ Ce lien est valable pendant 24 heures pour raisons de sécurité.
                                </p>
                            </div>

                            <p style="font-size: 15px; margin-bottom: 8px; color: #555;">
                                Cordialement,<br>
                                <strong style="color: #4709c2;">L'équipe Asa'ko</strong>
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td style="background-color: #4709c2; padding: 25px 40px; color: #fff; text-align: center;">
                            <p style="margin: 0 0 12px 0; font-size: 14px; font-weight: 600; color: #fff;">
                                Nous contacter :
                            </p>
                            <p style="margin: 0 0 8px 0; font-weight: 300; font-size: 14px;">
                                📧 <a href="mailto:contact@rna-dev.mg" style="text-decoration: none; color: #fff;">contact@rna-dev.mg</a>
                            </p>
                            <p style="margin: 0; font-size: 14px; font-weight: 300; color: #fff;">
                                📞 +261 34 61 112 63 / +261 32 69 864 11
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>