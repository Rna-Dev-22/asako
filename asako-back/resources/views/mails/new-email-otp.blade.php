<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Validation de votre nouvelle adresse e-mail</title>
    <style>
        body { margin: 0; padding: 0; font-family: Arial, sans-serif; line-height: 1.6; background-color: lightgray; }
        .container { max-width: 600px; margin: 40px auto; padding: 30px; background-color: white; border-radius: 8px; box-shadow: 0 0 10px rgba(0, 0, 0, 0.1); border-top: 5px solid darkblue; }
        h2 { color: darkblue; font-size: 24px; margin-bottom: 20px; border-bottom: 1px solid lightgray; padding-bottom: 10px; }
        p { color: #333; margin-bottom: 15px; }
        .code { display: block; width: fit-content; margin: 25px auto; padding: 15px 25px; background-color: whitesmoke; color: darkblue; font-size: 28px; font-weight: bold; text-align: center; border-radius: 5px; border: 1px dashed lightgray; letter-spacing: 2px; }
        .footer { font-size: 12px; color: gray; margin-top: 30px; text-align: center; padding-top: 15px; border-top: 1px solid lightgray; }
        strong { color: darkblue; }
    </style>
</head>
<body style="margin: 0; padding: 0; background-color: lightgray; font-family: Arial, sans-serif;">
    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout: fixed;">
        <tr>
            <td align="center" style="padding: 20px 0;">
                <table class="container" border="0" cellpadding="0" cellspacing="0" width="600"
                       style="max-width: 600px; background-color: white; border-radius: 8px; border-top: 5px solid darkblue; box-shadow: 0 0 10px rgba(0, 0, 0, 0.1); padding: 30px; margin: 0 auto;">
                    <tr>
                        <td style="padding: 0 20px;">
                            <h2 style="color: darkblue; font-size: 24px; margin-top: 0; margin-bottom: 20px; border-bottom: 1px solid lightgray; padding-bottom: 10px;">
                                Bonjour,
                            </h2>

                            <p style="color: #333; margin-bottom: 15px;">
                                Vous avez demandé à changer votre adresse e-mail. Veuillez utiliser le code ci-dessous pour confirmer la modification :
                            </p>

                            <div class="code" style="display: block; width: fit-content; margin: 25px auto; padding: 15px 25px; background-color: whitesmoke; color: darkblue; font-size: 28px; font-weight: bold; text-align: center; border-radius: 5px; border: 1px dashed lightgray; letter-spacing: 2px;">
                                {{ $otp }}
                            </div>

                            <p style="color: #333; margin-bottom: 15px;">
                                Ce code est valable pendant <strong style="color: darkblue;">10 minutes</strong>. Veuillez ne pas le partager avec qui que ce soit.
                            </p>

                            <p class="footer" style="font-size: 12px; color: gray; margin-top: 30px; text-align: center; padding-top: 15px; border-top: 1px solid lightgray;">
                                Si vous n'êtes pas à l'origine de ce changement, veuillez ignorer cet e-mail.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>