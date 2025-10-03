<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Réinitialisation de mot de passe</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: Arial, sans-serif;
            line-height: 1.6;
            background-color: lightgray;
        }

        .main-table {
            table-layout: fixed;
        }

        .center-cell {
            padding: 20px 0;
        }

        .container {
            max-width: 600px;
            background-color: white;
            border-radius: 8px;
            border-top: 5px solid darkblue;
            box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
            padding: 30px;
            margin: 0 auto;
        }

        .inner-padding {
            padding: 0 20px;
        }

        h2 {
            color: darkblue;
            font-size: 24px;
            margin-top: 0;
            margin-bottom: 20px;
            border-bottom: 1px solid lightgray;
            padding-bottom: 10px;
        }

        p {
            color: #333;
            margin-bottom: 15px;
        }

        .code {
            display: block;
            width: fit-content;
            margin: 25px auto;
            padding: 15px 25px;
            background-color: whitesmoke;
            color: darkblue;
            font-size: 28px;
            font-weight: bold;
            text-align: center;
            border-radius: 5px;
            border: 1px dashed lightgray;
            letter-spacing: 2px;
        }

        .footer {
            font-size: 12px;
            color: gray;
            margin-top: 30px;
            text-align: center;
            padding-top: 15px;
            border-top: 1px solid lightgray;
        }

        strong {
            color: darkblue;
        }
    </style>
</head>
<body>
    <table border="0" cellpadding="0" cellspacing="0" width="100%" class="main-table">
        <tr>
            <td align="center" class="center-cell">
                <table class="container" border="0" cellpadding="0" cellspacing="0" width="600">
                    <tr>
                        <td class="inner-padding">
                            <h2>
                                Bonjour,
                            </h2>

                            <p>
                                Vous avez demandé à réinitialiser votre mot de passe. Utilisez le code ci-dessous pour continuer :
                            </p>

                            <div class="code">
                                {{ $code }}
                            </div>

                            <p>
                                Ce code est valable pendant <strong>15 minutes</strong>. Veuillez ne pas le partager avec qui que ce soit.
                            </p>

                            <p class="footer">
                                Si vous n'avez pas demandé cette réinitialisation, vous pouvez ignorer cet email.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>