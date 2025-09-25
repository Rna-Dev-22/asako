<p>Bonjour {{ $user->first_name }},</p>

<p>Vous avez demandé à réinitialiser votre mot de passe. Cliquez sur le lien ci-dessous :</p>

<p>
    <a href="{{ $link }}">{{ $link }}</a>
</p>

<p>Si vous n’êtes pas à l’origine de cette demande, ignorez cet email.</p>

<p>Merci,<br>L’équipe {{ config('app.name') }}</p>
