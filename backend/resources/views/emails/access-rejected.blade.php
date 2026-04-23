<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #ba1a1a, #ff5252); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .header h1 { margin: 0; font-size: 24px; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .info-box { background: #fff3e0; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ff9800; }
        .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>SmartSyndic</h1>
            <p>Demande d'accès refusée</p>
        </div>
        <div class="content">
            <p>Bonjour <strong>{{ $user->nom }}</strong>,</p>
            
            <p>Nous regrettons de vous informer que votre demande d'accès à SmartSyndic a été <strong>refusée</strong>.</p>
            
            <div class="info-box">
                <p>Si vous pensez qu'il s'agit d'une erreur ou si vous avez des questions, veuillez contacter l'administrateur du système.</p>
            </div>
            
            <p>Cordialement,<br>L'équipe SmartSyndic</p>
        </div>
        <div class="footer">
            <p>Cet email a été envoyé automatiquement.</p>
        </div>
    </div>
</body>
</html>
