<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>ASAKO - Bienvenue !</title>
</head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f6f9; color: #333; margin: 0; padding: 0;">
    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout: fixed;">
        <tr>
            <td align="center" style="padding: 20px 0;">
                <table border="0" cellpadding="0" cellspacing="0" width="800"
                       style="max-width: 800px; background-color: #ffffff; border-radius: 8px; border-top: 5px solid #4709c2; box-shadow: 0 0 10px rgba(0, 0, 0, 0.1); margin: 0 auto; overflow: hidden;">

                    <tr>
                        <td style="background-color: #4709c2; padding: 25px 40px; color: #ffffff; text-align: center;">
                            <h2 style="font-size: 24px; font-weight: 600; letter-spacing: 0.5px; margin: 0;">
                                Bienvenue chez Asa'ko !
                            </h2>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding: 30px 40px; line-height: 1.6;">
                            <p style="font-size: 16px; line-height: 1.6; margin-top: 0; margin-bottom: 20px;">
                                Félicitations, <strong style="color: #4709c2;">{{ $userInfo->first_name ?? 'Cher Client' }}</strong> !
                            </p>

                            <p style="font-size: 15px; line-height: 1.6; margin-bottom: 25px; color: #555;">
                                Votre compte a été créé avec succès sur Asa'ko. Nous sommes ravis de vous accueillir. Vous pouvez dès à présent découvrir toutes nos produits et gérer votre profil.
                            </p>

                            <p style="font-size: 15px; font-weight: 600; color: #333; margin-bottom: 15px; border-bottom: 2px solid #4709c2; padding-bottom: 8px;">
                                Détails de votre compte :
                            </p>

                            <div style="background-color: #f8f9fa; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
                                <div style="padding: 15px; background-color: #ffffff; border-left: 4px solid #4709c2; border-radius: 6px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);">
                                    
                                    <div style="margin-bottom: 15px;">
                                        <div style="font-weight: 600; color: #333; margin-bottom: 8px; font-size: 14px;">Nom :</div>
                                        <div style="color: #4709c2; font-weight: 600; background-color: #e6f4ea; padding: 4px 10px; border-radius: 4px; display: inline-block; font-size: 14px;">
                                            {{ $userInfo->first_name ?? 'N/A' }}
                                        </div>
                                    </div>

                                    <div style="margin-bottom: 15px;">
                                        <div style="font-weight: 600; color: #333; margin-bottom: 8px; font-size: 14px;">Prénom :</div>
                                        <div style="color: #4709c2; font-weight: 600; background-color: #e6f4ea; padding: 4px 10px; border-radius: 4px; display: inline-block; font-size: 14px;">
                                            {{ $userInfo->last_name ?? 'N/A' }}
                                        </div>
                                    </div>

                                    <div style="margin-bottom: 15px;">
                                        <div style="font-weight: 600; color: #333; margin-bottom: 8px; font-size: 14px;">Email :</div>
                                        <div style="color: #4709c2; font-weight: 600; background-color: #e6f4ea; padding: 4px 10px; border-radius: 4px; display: inline-block; font-size: 14px;">
                                            {{ $userInfo->mail ?? 'N/A' }}
                                        </div>
                                    </div>

                                    <div style="margin-bottom: 15px;">
                                        <div style="font-weight: 600; color: #333; margin-bottom: 8px; font-size: 14px;">Contact :</div>
                                        <div style="color: #4709c2; font-weight: 600; background-color: #e6f4ea; padding: 4px 10px; border-radius: 4px; display: inline-block; font-size: 14px;">
                                            {{ $userInfo->contact_clean ?? 'N/A' }}
                                        </div>
                                    </div>

                                    <div style="margin-bottom: 15px;">
                                        <div style="font-weight: 600; color: #333; margin-bottom: 8px; font-size: 14px;">Adresse :</div>
                                        <div style="color: #4709c2; font-weight: 600; background-color: #e6f4ea; padding: 4px 10px; border-radius: 4px; display: inline-block; font-size: 14px;">
                                            {{ $userInfo->adresse ?? 'N/A' }}
                                        </div>
                                    </div>

                                    <div style="margin-bottom: 0;">
                                        <div style="font-weight: 600; color: #333; margin-bottom: 8px; font-size: 14px;">Date de création :</div>
                                        <div style="color: #4709c2; font-weight: 600; background-color: #e6f4ea; padding: 4px 10px; border-radius: 4px; display: inline-block; font-size: 14px;">
                                            {{ \Carbon\Carbon::parse($userInfo->created_at)->locale('fr')->isoFormat('LL') ?? 'N/A' }}
                                        </div>
                                    </div>

                                </div>
                            </div>

                            <div style="text-align: center; margin-bottom: 25px;">
                                <a href="{{ $profileUrl }}" target="_blank" style="display: inline-block; background-color: #4709c2; color: #ffffff; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; border: 1px solid #4709c2; font-size: 15px;">
                                    Accéder à mon Profil
                                </a>
                            </div>

                            <p style="font-size: 15px; margin-bottom: 8px; color: #555;">
                                L'équipe Asa'ko vous remercie de votre confiance.
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td style="background-color: #4709c2; padding: 15px 40px; color: #fff; text-align:center">
                            <p style="margin: 0 0 12px 0; font-size: 14px; font-weight: 600; color: #fff;">
                                Nous contacter :
                            </p>
                            <p style="margin: 0 0 8px 0; font-weight:300;font-size: 14px;">
                                📧 <a href="mailto:contact@rna-dev.mg" style="text-decoration: none; color:#fff">contact@rna-dev.mg</a>
                            </p>
                            <p style="margin: 0; font-size: 14px; font-weight:300; color:#fff">
                                📞 +261 34 61 112 63 / +261 32 69 864 11
                            </p>
                            <p style="margin: 0 0 8px 0; font-weight:300;font-size: 14px;">
                                <a href="https://asako.rna-dev.mg" target="_blank" style="color: #fff; text-decoration: none;">asako.rna-dev.mg</a>
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>