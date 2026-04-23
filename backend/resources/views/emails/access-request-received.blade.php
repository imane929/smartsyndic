<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #022448, #1e3a5f); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .header h1 { margin: 0; font-size: 24px; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #006b55; }
        .button { display: inline-block; background: #006b55; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; margin-top: 20px; }
        .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>SmartSyndic</h1>
            <p>Demande d'accès reçue</p>
        </div>
        <div class="content">
            <p>Bonjour <strong>{{ $user->nom }}</strong>,</p>
            
            <p>Nous avons bien reçu votre demande d'accès à SmartSyndic.</p>
            
            <div class="info-box">
                <p><strong>Ce qui va se passer :</strong></p>
                <ul>
                    <li>Votre demande a été transmise à l'administrateur</li>
                    <li>Vous recevrez un email dès que votre compte sera approuvé</li>
                    <li>Cet email contiendra un lien pour activer votre compte et définir votre mot de passe</li>
                </ul>
            </div>
            
            <p>Merci de votre patience. Nous vous informerons dès que votre demande aura été traitée.</p>
            
            <p>Cordialement,<br>L'équipe SmartSyndic</p>
        </div>
        <div class="footer">
            <p>Cet email a été envoyé automatiquement. Merci de ne pas y répondre.</p>
        </div>
    </div>
</body>
</html>
