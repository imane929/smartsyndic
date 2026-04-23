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
        .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ba1a1a; }
        .info-row { display: flex; padding: 10px 0; border-bottom: 1px solid #eee; }
        .info-label { font-weight: bold; width: 120px; color: #666; }
        .info-value { flex: 1; }
        .button-approve { display: inline-block; background: #006b55; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; margin-right: 10px; }
        .button-reject { display: inline-block; background: #ba1a1a; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; }
        .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>SmartSyndic</h1>
            <p>Nouvelle demande d'accès</p>
        </div>
        <div class="content">
            <p>Bonjour Administrateur,</p>
            
            <p>Une nouvelle demande d'accès a été reçue sur SmartSyndic.</p>
            
            <div class="info-box">
                <div class="info-row">
                    <span class="info-label">Nom :</span>
                    <span class="info-value">{{ $user->nom }}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Email :</span>
                    <span class="info-value">{{ $user->email }}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Téléphone :</span>
                    <span class="info-value">{{ $user->telephone ?? 'Non renseigné' }}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Adresse :</span>
                    <span class="info-value">{{ $user->adresse ?? 'Non renseignée' }}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Date :</span>
                    <span class="info-value">{{ $user->created_at->format('d/m/Y H:i') }}</span>
                </div>
            </div>
            
            <p>Veuillez vous rendre dans votre espace d'administration pour approuver ou refuser cette demande.</p>
            
            <p>Cordialement,<br>SmartSyndic - Système automatique</p>
        </div>
        <div class="footer">
            <p>Cet email a été envoyé automatiquement.</p>
        </div>
    </div>
</body>
</html>
