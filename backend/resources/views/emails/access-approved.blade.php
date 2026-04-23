<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #006b55, #00a080); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .header h1 { margin: 0; font-size: 24px; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .success-box { background: #e8f5e9; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #006b55; }
        .button { display: inline-block; background: linear-gradient(135deg, #022448, #1e3a5f); color: white; padding: 14px 35px; text-decoration: none; border-radius: 8px; margin-top: 20px; font-weight: bold; }
        .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>SmartSyndic</h1>
            <p>Votre compte a été approuvé !</p>
        </div>
        <div class="content">
            <p>Bonjour <strong>{{ $user->nom }}</strong>,</p>
            
            <p>Great news! Votre demande d'accès à SmartSyndic a été <strong>approuvée</strong>.</p>
            
            <div class="success-box">
                <p><strong>Prochaine étape :</strong></p>
                <p>Cliquez sur le bouton ci-dessous pour activer votre compte et définir votre mot de passe.</p>
            </div>
            
            <p style="text-align: center;">
                <a href="{{ $activationUrl }}" class="button">Activer mon compte</a>
            </p>
            
            <p style="font-size: 12px; color: #666;">Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :</p>
            <p style="font-size: 11px; word-break: break-all; color: #666;">{{ $activationUrl }}</p>
            
            <p>Cordialement,<br>L'équipe SmartSyndic</p>
        </div>
        <div class="footer">
            <p>Cet email a été envoyé automatiquement. Merci de ne pas y répondre.</p>
        </div>
    </div>
</body>
</html>
