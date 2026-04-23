# SmartSyndic - Backend Laravel

## Configuration

### 1. Installer les dépendances

```bash
composer install
```

### 2. Configurer la base de données

Éditez le fichier `.env` :

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=smartsyndic
DB_USERNAME=root
DB_PASSWORD=
```

Créez la base de données MySQL :

```sql
mysql -u root -p
CREATE DATABASE smartsyndic;
EXIT;
```

### 3. Générer les clés et installer Sanctum

```bash
php artisan key:generate
php artisan install:api
```

### 4. Créer les tables et charger les données de test

```bash
php artisan migrate
php artisan db:seed
```

### 5. Lancer le serveur

```bash
php artisan serve
```

L'API sera disponible sur : `http://localhost:8000/api`

## Comptes de test

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | admin@syndic.ma | Admin123 |
| Trésorier | tresorier@syndic.ma | Tresorier123 |
| Propriétaire | ahmed.amrani@email.com | Proprio123 |

## API Endpoints

### Authentification
- `POST /api/auth/login` - Connexion
- `POST /api/auth/register` - Inscription
- `POST /api/auth/logout` - Déconnexion
- `GET /api/auth/profile` - Profil

### Ressources
- `/api/immeubles` - Immeubles
- `/api/appartements` - Appartements
- `/api/charges` - Charges
- `/api/paiements` - Paiements
- `/api/depenses` - Dépenses
- `/api/categories` - Catégories
- `/api/reclamations` - Réclamations
- `/api/annonces` - Annonces
- `/api/messages` - Messages
- `/api/proprietaires` - Utilisateurs
- `/api/parametres` - Paramètres
- `/api/dashboard` - Tableaux de bord

## Structure du projet

```
backend/
├── app/
│   ├── Http/Controllers/Api/  # Contrôleurs API
│   └── Models/                # Modèles Eloquent
├── database/
│   ├── migrations/            # Schéma de base de données
│   └── seeders/              # Données de test
└── routes/
    └── api.php               # Routes API
```
