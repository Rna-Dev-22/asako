<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Asa'ko - Validation de votre nouvelle adresse e-mail</title>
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
                                Asa'ko - Confirmation de Changement d'E-mail
                            </h2>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 30px 40px; line-height: 1.6;">
                            <p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
                                Bonjour,
                            </p>

                            <p style="color: #333; margin-bottom: 15px;">
                                Vous avez demandé à changer votre adresse e-mail. Veuillez utiliser le code ci-dessous pour confirmer la modification :
                            </p>

                            <div style="display: block; width: fit-content; margin: 25px auto; padding: 15px 25px; background-color: #f8f9fa; color: #4709c2; font-size: 28px; font-weight: bold; text-align: center; border-radius: 5px; border: 1px dashed #dee2e6; letter-spacing: 2px;">
                                {{ $otp }}
                            </div>

                            <p style="color: #333; margin-bottom: 15px;">
                                Ce code est valable pendant <strong style="color: #4709c2;">10 minutes</strong>. Veuillez ne pas le partager avec qui que ce soit.
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td style="font-size: 12px; color: #888888; margin-top: 30px; text-align: center; padding: 15px 40px; border-top: 1px solid #eeeeee;">
                             Si vous n'êtes pas à l'origine de ce changement, veuillez ignorer cet e-mail.
                        </td>
                    </tr>
                    {{-- FOOTER --}}
                    @include('mails.footer')
                </table>
            </td>
        </tr>
    </table>
</body>
</html>