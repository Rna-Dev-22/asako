<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>ASAKO - Bienvenue !</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 0;
            background-color: #f4f4f4;
            color: #475252; 
        }
        .container {
            max-width: 600px;
            margin: 20px auto;
            background-color: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        }
        .header {
            background-color: #4709c2;
            color: #ffffff;
            padding: 20px;
            text-align: center;
        }
        .content {
            padding: 30px;
            line-height: 1.6;
        }
        h1 {
            color: #ffffff;
            margin: 0;
            font-size: 24px;
        }
        h2 {
            color: #4709c2; 
            font-size: 20px;
            margin-top: 0;
            margin-bottom: 15px;
        }
        .details-table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
            border: 1px solid #e0e0e0;
            border-radius: 4px;
            overflow: hidden;
        }
        .details-table td {
            padding: 10px 15px;
            border-bottom: 1px solid #e0e0e0;
        }
        .details-table tr:last-child td {
            border-bottom: none;
        }
        .label {
            font-weight: bold;
            color: #475252;
            width: 35%;
        }
        .data {
            color: #4709c2;
            font-weight: 500;
        }
        .button-area {
            text-align: center;
            margin: 30px 0;
        }
        .button {
            display: inline-block;
            background-color: #4709c2;
            color: #ffffff;
            padding: 12px 25px;
            text-decoration: none;
            border-radius: 5px;
            font-weight: bold;
            transition: background-color 0.3s;
            border: 1px solid #4709c2;
        }
        .footer {
            text-align: center;
            padding: 20px;
            font-size: 12px;
            color: #888888;
            border-top: 1px solid #eeeeee;
        }
    </style>
</head>
<body style="font-family: Arial, sans-serif;margin: 20px auto; padding: 0; background-color: #f4f4f4; color: #475252;">

    <div class="container" style="max-width: 600px; margin: 20px auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);">
        
        <div class="header" style="background-color: #4709c2; color: #ffffff; padding: 20px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px;">Bienvenue chez Asa'ko !</h1>
        </div>

        <div class="content" style="padding: 30px; line-height: 1.6;">
            
            <h2>Félicitations, {{ $userInfo->first_name ?? 'Cher Client' }} !</h2>
            
            <p style="margin-bottom: 20px;">
                Votre compte a été créé avec succès sur Asa'ko. Nous sommes ravis de vous accueillir. Vous pouvez dès à présent découvrir toutes nos produits et gérer votre profil.
            </p>

            <p style="font-weight: bold; color: #475252;">Détails de votre compte :</p>
            
            <table class="details-table" role="presentation" cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin: 20px 0; border: 1px solid #e0e0e0; border-radius: 4px; overflow: hidden;">
                <tbody>
                    <tr>
                        <td class="label" style="padding: 10px 15px; border-bottom: 1px solid #e0e0e0; font-weight: bold; color: #475252; width: 35%;">Nom </td>
                        <td class="data" style="padding: 10px 15px; border-bottom: 1px solid #e0e0e0; color: #4709c2; font-weight: 500;">{{ $userInfo->first_name ?? '' }}</td>
                    </tr>
                    <tr>
                        <td class="label" style="padding: 10px 15px; border-bottom: 1px solid #e0e0e0; font-weight: bold; color: #475252; width: 35%;">Prénom </td>
                        <td class="data" style="padding: 10px 15px; border-bottom: 1px solid #e0e0e0; color: #4709c2; font-weight: 500;"> {{ $userInfo->last_name ?? '' }}</td>
                    </tr>
                    <tr>
                        <td class="label" style="padding: 10px 15px; border-bottom: 1px solid #e0e0e0; font-weight: bold; color: #475252; width: 35%;"> email</td>
                        <td class="data" style="padding: 10px 15px; border-bottom: 1px solid #e0e0e0; color: #4709c2; font-weight: 500;">{{ $userInfo->mail ?? 'N/A' }}</td>
                    </tr>
                    <tr>
                        <td class="label" style="padding: 10px 15px; border-bottom: 1px solid #e0e0e0; font-weight: bold; color: #475252; width: 35%;">Contact</td>
                        <td class="data" style="padding: 10px 15px; border-bottom: 1px solid #e0e0e0; color: #4709c2; font-weight: 500;">{{ $userInfo->contact_clean ?? 'N/A' }}</td>
                    </tr>
                    <tr>
                        <td class="label" style="padding: 10px 15px; border-bottom: 1px solid #e0e0e0; font-weight: bold; color: #475252; width: 35%;">Adresse</td>
                        <td class="data" style="padding: 10px 15px; border-bottom: 1px solid #e0e0e0; color: #4709c2; font-weight: 500;">{{ $userInfo->adresse ?? 'N/A' }}</td>
                    </tr>
                    <tr>
                        <td class="label" style="padding: 10px 15px; border-bottom: 1px solid #e0e0e0; font-weight: bold; color: #475252; width: 35%;">Date de création</td>
                        <td class="data" style="padding: 10px 15px; border-bottom: 1px solid #e0e0e0; color: #4709c2; font-weight: 500;">{{ \Carbon\Carbon::parse($userInfo->created_at)->locale('fr')->isoFormat('LL') ?? 'N/A' }}</td>
                    </tr>
                </tbody>
            </table>

            <div class="button-area" style="text-align: center; margin: 30px 0;">
                <a href="{{ $profileUrl }}" class="button" target="_blank" style="display: inline-block; background-color: #4709c2; color: #ffffff; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; border: 1px solid #4709c2;">
                    Accéder à mon Profil
                </a>
            </div>

            <p>
                L'équipe Asa'ko vous remercie de votre confiance.
            </p>
        </div>
        
    </div>

    @include('mails.footer')

</body>
</html>