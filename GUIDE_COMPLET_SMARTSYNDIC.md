# SmartSyndic - Guide Complet et Détaillé

## TABLE DES MATIÈRES
1. [Architecture Générale](#1-architecture-générale)
2. [Les Rôles et Responsabilités](#2-les-rôles-et-responsabilités)
3. [Les Logements (Appartements)](#3-les-logements-appartements)
4. [Comment un Propriétaire Paye](#4-comment-un-propriétaire-paye)
5. [Paiement pour Plusieurs Mois](#5-paiement-pour-plusieurs-mois)
6. [Le Trésorier peut-il payer pour un Propriétaire?](#6-le-trésorier-peut-il-payer-pour-un-propriétaire)
7. [Les Locataires (Locataires)](#7-les-locataires-locataires)
8. [Flux des Charges et Paiements](#8-flux-des-charges-et-paiements)
9. [Questions du Jury/Professeur](#9-questions-du-juryprofesseur)

---

## 1. Architecture Générale

### 1.1 Stack Technique

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (React)                         │
│  localhost:3000                                             │
│  - Pages: Login, Dashboard, Charges, Dépenses, etc.        │
│  - Composants: Sidebar, Forms, Tableaux                     │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ API REST (Axios)
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   BACKEND (Laravel 12)                       │
│  localhost:8000/api/...                                    │
│  - Controllers: Auth, Charges, Paiements, etc.             │
│  - Models: Proprietaire, Appartement, Charge, etc.         │
│  - Middleware: auth:sanctum                                 │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    BASE DE DONNÉES (MySQL)                  │
│  Tables: proprietaires, appartements, charges, paiements,  │
│          depenses, reclamations, annonces, messages         │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 Structure de la Base de Données

```sql
proprietaires (Users)
├── id, nom, email, password, telephone, adresse, role
│   └── role: 'admin' | 'tresorier' | 'proprietaire'
│
├── appartements
│   ├── id, immeuble_id, numero, etage, surface, statut
│   │
│   └── appartement_proprietaire (table pivot)
│       └── proprietaire_id, appartement_id, date_acquisition
│
├── charges (cotisations mensuelles)
│   ├── id, appartement_id, montant, mois, annee, statut
│   │   └── statut: 'non_paye' | 'paye'
│   │
│   └── paiements
│       ├── id, charge_id, montant, date_paiement
│       │         mode_paiement, reference, notes
│       │
│       └── mode_paiement: 'especes' | 'virement' | 'cheque' | 'carte_bancaire'
│
├── depenses
│   ├── id, categorie_depense_id, user_id, description
│   │         montant, date_depense, mois, annee, justificatif
│   │
│   └── categories_depenses
│       └── Personnel | Entretien | Services | Administratif | Exceptionnel
│
├── reclamations
│   ├── id, proprietaire_id, appartement_id, titre, description
│   │         statut, created_at, updated_at
│   │   └── statut: 'ouvert' | 'en_cours' | 'resolu' | 'ferme'
│   │
│   └── reclamation_comments
│       └── id, reclamation_id, proprietaire_id, contenu, created_at
│
├── annonces
│   ├── id, proprietaire_id, titre, contenu, categorie, statut
│   │   └── categorie: 'information' | 'urgent' | 'social' | 'financier'
│   │   └── statut: 'active' | 'archive'
│   │
│   └── messages
│       └── expediteur_id, destinataire_id, contenu, lu, created_at
│
└── parametres (clé-valeur pour configuration)
```

---

## 2. Les Rôles et Responsabilités

### 2.1 ADMINISTRATEUR (Syndic)

```
┌─────────────────────────────────────────────────────────────┐
│                    ADMINISTRATEUR                           │
├─────────────────────────────────────────────────────────────┤
│ ✅ GESTION COMPLETE                                         │
│   - Créer/modifier/supprimer utilisateurs                   │
│   - Gérer les immeubles et appartements                     │
│   - Configurer les paramètres (montant charges, etc.)      │
├─────────────────────────────────────────────────────────────┤
│ ✅ GESTION FINANCIÈRE                                       │
│   - Générer les charges mensuelles (1 clic)                │
│   - Enregistrer les paiements                              │
│   - Enregistrer les dépenses                                │
│   - Voir toutes les statistiques financières               │
├─────────────────────────────────────────────────────────────┤
│ ✅ COMMUNICATION                                            │
│   - Publier des annonces                                     │
│   - Répondre aux réclamations                               │
│   - Envoyer des messages aux propriétaires                 │
├─────────────────────────────────────────────────────────────┤
│ ✅ TABLEAU DE BORD                                          │
│   - Vue synthétique (taux recouvrement, impayés)           │
│   - Graphiques évolution mensuelle                         │
│   - Dernières activités et alertes                         │
└─────────────────────────────────────────────────────────────┘
```

**Permissions admin dans le code:**
- Accès à toutes les routes API
- Peut approves/reject demandes d'accès
- Peut supprimer cualquier donnée
- Peut gérer les catégories de dépenses

### 2.2 TRÉSORIER

```
┌─────────────────────────────────────────────────────────────┐
│                      TRÉSORIER                              │
├─────────────────────────────────────────────────────────────┤
│ ✅ ENREGISTREMENT DES DÉPENSES                              │
│   - Ajouter une nouvelle dépense                           │
│   - Catégoriser (Personnel, Entretien, Services...)         │
│   - Upload justificatif (PDF/image)                        │
│   - Associer à un mois/année                              │
├─────────────────────────────────────────────────────────────┤
│ ✅ ENREGISTREMENT DES PAIEMENTS                             │
│   - Enregistrer qu'un propriétaire a payé                 │
│   - Choisir mode paiement (espèces, virement, etc.)        │
│   - Ajouter référence (numéro reçu, etc.)                  │
├─────────────────────────────────────────────────────────────┤
│ ✅ CONSULTATION                                             │
│   - Voir toutes les recettes                               │
│   - Voir toutes les dépenses                               │
│   - Générer l'état financier                               │
│   - Exporter PDF/Excel                                     │
├─────────────────────────────────────────────────────────────┤
│ ❌ NE PEUT PAS:                                             │
│   - Créer/modifier utilisateurs                            │
│   - Publier des annonces                                   │
│   - Gérer les immeubles/appartements                       │
│   - Supprimer des données                                   │
└─────────────────────────────────────────────────────────────┘
```

**Permissions trésorier dans le code:**
```php
// PaiementController.php - ligne 53
if (!$request->user()->isAdmin() && !$request->user()->isTresorier()) {
    return response()->json(['success' => false, 'message' => 'Accès non autorisé'], 403);
}
```

### 2.3 PROPRIÉTAIRE

```
┌─────────────────────────────────────────────────────────────┐
│                     PROPRIÉTAIRE                            │
├─────────────────────────────────────────────────────────────┤
│ ✅ MES APPARTEMENTS                                         │
│   - Voir la liste de ses appartements                      │
│   - Voir numéro, étage, surface                            │
├─────────────────────────────────────────────────────────────┤
│ ✅ MES CHARGES                                              │
│   - Voir ses charges mensuelles                            │
│   - Statut (payé/non payé)                                 │
│   - Historique complet                                     │
├─────────────────────────────────────────────────────────────┤
│ ✅ MES PAIEMENTS                                            │
│   - Historique des paiements effectués                    │
│   - Filtre par année                                        │
│   - Montant total payé                                      │
├─────────────────────────────────────────────────────────────┤
│ ✅ RÉCLAMATIONS                                             │
│   - Soumettre une réclamation                               │
│   - Suivre le statut                                       │
│   - Ajouter des commentaires                               │
├─────────────────────────────────────────────────────────────┤
│ ✅ COMMUNICATION                                            │
│   - Lire les annonces                                       │
│   - Envoyer des messages au syndic                         │
│   - Recevoir des notifications                             │
├─────────────────────────────────────────────────────────────┤
│ ❌ NE PEUT PAS:                                             │
│   - Enregistrer des paiements (c'est le syndic qui le fait)│
│   - Créer des dépenses                                     │
│   - Gérer d'autres propriétaires                           │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. Les Logements (Appartements)

### 3.1 Modèle de Données

```
Appartement:
├── numero (string)        Ex: "A101", "B205"
├── etage (integer)        Ex: 1, 2, 3
├── surface (decimal)      Ex: 85.50 m²
├── immeuble_id (foreign)  Lien vers l'immeuble
└── statut (string)        'libre' | 'occupe' | 'en_mise'
```

### 3.2 Les Logements sont-ils Meublés?

**Réponse:** Le projet **ne gère pas** si les logements sont meublés ou non. C'est une information supplémentaire qui n'est pas dans le cahier des charges.

**Pourquoi?** Le projet gère la **copropriété** (les charges communes), pas le contenu des appartements. C'est comme dans la vraie vie: le syndic gère les parties communes, pas ce qu'il y a dans chaque appartement.

### 3.3 Relation Propriétaire-Appartement

```php
// Plusieurs propriétaires peuvent拥有 un appartement
// Un propriétaire peut avoir plusieurs appartements
// Via la table pivot 'appartements_proprietaires'
```

**Exemple:**
- Mr. Ahmed achète l'appartement A101 en 2020
- En 2023, il achète aussi l'appartement B205
- Les deux apparaissent dans son espace

---

## 4. Comment un Propriétaire Paye

### 4.1 Processus de Paiement

```
┌─────────────────────────────────────────────────────────────┐
│              FLUX DE PAIEMENT (DANS L'APPLICATION)         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ÉTAPE 1: Le Syndic génère les charges                     │
│  ─────────────────────────────────────                      │
│  Admin clique "Générer les charges"                        │
│  → Système crée une charge pour chaque appartement         │
│  → Pour chaque mois/année (ex: Mars 2026)                  │
│  → Montant configuré dans les paramètres                   │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│  ÉTAPE 2: Le Propriétaire va payer (physiquement)          │
│  ─────────────────────────────────────────────               │
│  Le propriétaire:                                           │
│  - Va à la banque / donne espèces / fait virement         │
│  - Paiement réel: par espèces, virement, chèque...         │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│  ÉTAPE 3: Le Syndic enregistre dans l'app                  │
│  ──────────────────────────────────────────────             │
│  Admin ou Trésorier:                                        │
│  1. Va dans "Paiements"                                    │
│  2. Clique "Nouveau paiement"                              │
│  3. Sélectionne l'appartement + le mois                    │
│  4. Indique: montant, date, mode (espèces/virement/etc.)  │
│  5. Sauvegarde                                             │
│  → La charge passe de "non_paye" à "paye"                  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 4.2 Modes de Paiement Supportés

```php
// Dans PaiementController.php - ligne 64
'mode_paiement' => 'required|in:especes,virement,cheque,carte_bancaire'
```

| Mode | Signification |
|------|---------------|
| `especes` | Paiement en espèces (espèces) |
| `virement` | Virement bancaire |
| `cheque` | Chèque bancaire |
| `carte_bancaire` | Paiement par carte |

### 4.3 Limitation Actuelle du Projet

> **IMPORTANT:** Ce projet **n'a pas de paiement en ligne intégré**. 
> - Le propriétaire paye **physiquement** (banque, espèces)
> - Le syndic **enregistre** manuellement le paiement dans l'app

**C'est volontaire** - voir le cahier des charges:
```
9.1 Court Terme (Évolutions Futures)
→ Intégration paiement en ligne (CIB Pay, PayPlus)
→ Notifications par email/SMS automatisées
```

---

## 5. Paiement pour Plusieurs Mois

### 5.1 Scénario: Propriétaire doit 3 mois

```
Situation: Monsieur Ahmed doit 3 mois de charges
- Janvier 2026: 500 DH (non payé)
- Février 2026: 500 DH (non payé)  
- Mars 2026: 500 DH (non payé)
Total: 1500 DH
```

### 5.2 Comment payer 1, 2 ou 3 mois?

**Option A: Paiement pour 1 seul mois**
```
Le propriétaire paye seulement Mars (500 DH)
→ On crée 1 paiement pour la charge de Mars
→ Mars devient "payé"
→ Janvier et Février restent "non_payé"
```

**Option B: Paiement pour 2 mois**
```
Le propriétaire paye Janvier + Février (1000 DH)
→ On crée 2 paiements (ou 1 paiement de 1000 DH)
→ On lie aux charges de Janvier et Février
→ Les 2 deviennent "payé"
```

**Option C: Paiement pour 3 mois (totalité)**
```
Le propriétaire paye tout (1500 DH)
→ On crée un paiement de 1500 DH
→ Ou on crée 3 paiements de 500 DH chacun
→ Toutes les charges deviennent "payé"
```

### 5.3 Logique dans le Code

```php
// Chaque payment est lié à UNE charge (un seul mois)
// Charge.php - ligne 31
public function paiement()
{
    return $this->hasOne(Paiement::class);
}
```

**Pour payer plusieurs mois, on crée plusieurs enregistrements de paiement.**

### 5.4 Règle Métier du Cahier des Charges

```
4.2 Gestion des Charges et Paiements
Règles métier : 
- Paiement global réparti sur les mois impayés (du plus ancien au plus récent)
- Liste des impayés : Génération automatique, exportable (PDF/Excel)
```

---

## 6. Le Trésorier peut-il payer pour un Propriétaire?

### 6.1 RÉPONSE: OUI

Le trésorier a les **mêmes permissions** que l'admin pour les paiements:

```php
// PaiementController.php - ligne 53
if (!$request->user()->isAdmin() && !$request->user()->isTresorier()) {
    return response()->json(['success' => false, 'message' => 'Accès non autorisé'], 403);
}
```

### 6.2 Comment le Syndic Sait-il que le Paiement est Réel?

```
┌─────────────────────────────────────────────────────────────┐
│               COMMENT VÉRIFIER LE PAIEMENT?                │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  1. REÇU DE PAIEMENT / RELEVE BANCAIRE                     │
│     - Le propriétaire montre le reçu                         │
│     - Le syndic vérifie le virement sur son compte         │
│                                                             │
│  2. RÉFÉRENCE DANS LE SYSTÈME                              │
│     - Le Trésorier peut ajouter une référence              │
│     - Ex: "Reçu #1234", "Virement du 15/03/2026"           │
│                                                             │
│  3. NOTES                                                   │
│     - Champ "notes" pour ajouter des détails               │
│     - Ex: "Payé par espèces au bureau du syndic"           │
│                                                             │
│  4. JUSTIFICATIF (NON IMPLEMENTÉ ACTUELLEMENT)             │
│     - Pas de upload de reçu dans la version actuelle       │
│     - Évolution future possible                            │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 6.3 Scénario Réel

```
Monsieur Ahmed donne 1500 DH en espèces au Trésorier
─────────────────────────────────────────────────────
Trésorier:
1. Vérifie les billets (authenticité)
2. Dépose l'argent en banque
3. Dans l'app:
   - Navigation vers Paiements
   - "Nouveau paiement"
   - Sélectionne l'appartement de Ahmed
   - Montant: 1500
   - Mode: Especes
   - Référence: "Espèces reçu le 15/03/2026"
   - Sauvegarder
4. Le système marque les 3 charges comme "payé"
```

---

## 7. Les Locataires (Locataires)

### 7.1 RÉPONSE: NON, les locataires ne sont PAS dans ce projet

```
┌─────────────────────────────────────────────────────────────┐
│                    PROPRIÉTAIRE vs LOCATAIRE                │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Ce projet gère les COPROPRIÉTAIRES (Propriétaires)        │
│                                                             │
│  - Propriétaire = celui qui possède l'appartement          │
│    → Paie les charges de copropriété                       │
│    → A un compte dans l'application                       │
│                                                             │
│  - Locataire = celui qui loue l'appartement               │
│    → Ne figure pas dans l'application                     │
│    → Paiement du loyer au propriétaire (hors projet)       │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 7.2 Pourquoi?

D'après le cahier des charges:
- Le projet gère la **copropriété**
- Les charges sont pour les **propriétaires** (parties communes)
- Le locataire paie un **loyer** au propriétaire (pas au syndic)

### 7.3 Evolution Future Possible

```
9.2 Moyen Terme (Évolutions Futures)
- Gestion des Assemblées Générales (convocation, votes)
```

On pourrait imaginer ajouter les locataires plus tard, mais ce n'est pas dans la version actuelle.

---

## 8. Flux des Charges et Paiements

### 8.1 Diagramme du Flux Financier

```
                    ┌─────────────────────────────┐
                    │   PARAMÈTRES (Admin)        │
                    │   - Montant charges mensuelles│
                    │   - Nom immeuble            │
                    └──────────────┬──────────────┘
                                   │
                                   ▼
              ┌────────────────────────────────────────┐
              │  GÉNÉRATION DES CHARGES (Admin)        │
              │  - Pour chaque appartement             │
              │  - Pour un mois spécifique (ex: Mars)  │
              │  - Statut: "non_paye"                  │
              └──────────────┬─────────────────────────┘
                             │
                             ▼
         ┌───────────────────────────────────────────┐
         │           CHARGES CRÉÉES                  │
         │  Appartement A101 - Mars 2026 - 500 DH    │
         │  Appartement A102 - Mars 2026 - 500 DH    │
         │  ...                                      │
         └───────────────┬───────────────────────────┘
                         │
         ┌───────────────┴───────────────────────────┐
         │                                           │
         ▼                                           ▼
┌─────────────────┐                    ┌─────────────────┐
│ PROPRIÉTAIRE    │                    │   ÉCHÉANCE      │
│ paye (physique) │                    │   passes        │
└────────┬────────┘                    └────────┬────────┘
         │                                     │
         ▼                                     ▼
┌─────────────────────┐            ┌─────────────────────┐
│ TRÉSORIER/ADMIN    │            │   IMPAYÉS          │
│ Enregistre paiement│            │   (Liste auto)     │
│ dans le système    │            │   Export PDF/Excel │
└────────┬───────────┘            └─────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────┐
│         CHARGE DEVIENT "PAYÉ"               │
│   + Enregistrement Paiement créé            │
│   (montant, date, mode, référence)         │
└─────────────────────────────────────────────┘
```

### 8.2 Tableau Récapitulatif des Actions par Rôle

| Action | Admin | Trésorier | Propriétaire |
|--------|-------|-----------|--------------|
| Créer utilisateur | ✅ | ❌ | ❌ (peut demander accès) |
| Générer charges | ✅ | ❌ | ❌ |
| Enregistrer paiement | ✅ | ✅ | ❌ |
| Enregistrer dépense | ✅ | ✅ | ❌ |
| Publier annonce | ✅ | ❌ | ❌ |
| Gérer immeuble/appartements | ✅ | ❌ | ❌ |
| Soumettre réclamation | ✅ | ✅ | ✅ |
| Voir ses charges | ✅ | ✅ | ✅ |
| Voir statistiques | ✅ | ✅ | ❌ (seulement les siennes) |

---

## 9. Questions du Jury/Professeur

### Question 1: "Comment un propriétaire peut-il payer?"
> **Réponse:** Le propriétaire paye physiquement (espèces/virement/chéquier), puis le syndic (admin ou trésorier) enregistre le paiement dans l'application. Ce n'est pas un paiement en ligne intégré.

### Question 2: "Que se passe-t-il si un propriétaire veut payer pour 2 mois?"
> **Réponse:** On enregistre le paiement pour les 2 charges correspondantes. Le système permet de payer plusieurs mois soit en un seul paiement (total), soit mois par mois.

### Question 3: "Le trésorier peut-il enregistrer un paiement?"
> **Réponse:** Oui, le trésorier a les mêmes permissions que l'admin pour les paiements et dépenses. Il peut enregistrer qu'un propriétaire a payé.

### Question 4: "Comment le syndic vérifie-t-il que le paiement est réel?"
> **Réponse:** Via le reçu physique, le relevé bancaire, ou la référence ajoutée dans le champ "notes" du paiement. L'application ne fait pas de vérification automatique (pas d'intégration bancaire).

### Question 5: "Est-ce que les locataires sont dans le projet?"
> **Réponse:** Non, le projet gère uniquement les propriétaires (copropriétaires). Les locataires ne sont pas dans le système.

### Question 6: "Les appartements sont-ils meublés?"
> **Réponse:** Cette information n'est pas gérée dans le projet. Le syndic gère les charges de copropriété, pas le contenu des appartements.

### Question 7: "Quel est le rôle exact de l'admin?"
> **Réponse:** L'admin (syndic) gère tout: utilisateurs, immeubles, apartments, charges, paiements, dépenses, annonces, réclamations, paramètres.

### Question 8: "Quel est le rôle exact du trésorier?"
> **Réponse:** Le trésorier s'occupe uniquement des aspects financiers: enregistrer les paiements et les dépenses, consulter les données financières, générer des rapports.

### Question 9: "Quel est le rôle exact du propriétaire?"
> **Réponse:** Le propriétaire peut: voir ses appartements, voir ses charges et paiements, soumettre des réclamations, lire les annonces, envoyer des messages.

### Question 10: "Comment fonctionne la génération automatique des charges?"
> **Réponse:** L'admin clique "Générer les charges" et le système crée une charge pour chaque appartement pour le mois en cours. Le montant est configurable dans les paramètres.

### Question 11: "Que se passe-t-il si une charge est déjà payée?"
> **Réponse:** Le système refuse d'enregistrer un nouveau paiement avec le message: "Cette charge est déjà payée" (voir PaiementController.php ligne 79-84).

### Question 12: "Comment supprimer un paiement?"
> **Réponse:** Seul l'admin peut supprimer un paiement. La charge revient automatiquement à "non_payé".

### Question 13: "Comment les dépenses sont-elles catégorisées?"
> **Réponse:** 5 catégories: Personnel (gardien, nettoyage), Entretien (jardinage, réparations), Services (électricité, eau, ascenseur), Administratif (fournitures, frais bancaires), Exceptionnel (travaux AG).

### Question 14: "Peut-on uploader des justificatifs pour les dépenses?"
> **Réponse:** Oui, le champ 'justificatif' existe dans le modèle Depense mais l'interface d'upload n'est pas implémentée dans cette version.

### Question 15: "Comment fonctionne le système de réclamations?"
> **Réponse:** Le propriétaire soumet une réclamation → statut "ouvert". L'admin change le statut (en_cours → résolu → fermé). Les deux peuvent ajouter des commentaires.

---

## 10. Comment Lancer le Projet

```bash
# Terminal 1 - Backend
cd backend
php artisan serve
# → http://localhost:8000

# Terminal 2 - Frontend  
cd frontend
npm start
# → http://localhost:3000
```

### Comptes de test:
- **Admin:** admin@syndic.ma / Admin123
- **Trésorier:** tresorier@syndic.ma / Tresorier123  
- **Propriétaire:** ahmed.amrani@email.com / Proprio123

---

## 11. Résumé Visuel

```
                    ┌──────────────────────────────┐
                    │      SMART SYNDIC            │
                    │   Gestion de Copropriété     │
                    └──────────────┬───────────────┘
                                   │
        ┌──────────────────────────┼──────────────────────────┐
        │                          │                          │
        ▼                          ▼                          ▼
┌───────────────┐         ┌───────────────┐         ┌───────────────┐
│    ADMIN      │         │   TRÉSORIER   │         │  PROPRIÉTAIRE │
│   (Syndic)    │         │   (Finance)   │         │   (Client)    │
├───────────────┤         ├───────────────┤         ├───────────────┤
│ • Tout gérer  │         │ • Paiements   │         │ • Ses charges│
│ • Charges     │         │ • Dépenses    │         │ • Ses paiement│
│ • Paiements  │         │ • Rapports    │         │ • Réclamations│
│ • Dépenses   │         │               │         │ • Annonces    │
│ • Annonces   │         │               │         │ • Messages    │
│ • Réclamations│        │               │         │               │
│ • Messages   │         │               │         │               │
│ • Paramètres │         │               │         │               │
└───────────────┘         └───────────────┘         └───────────────┘
                                   │
                                   ▼
              ┌──────────────────────────────────────┐
              │        FLUX FINANCIER                │
              │                                      │
              │  Charges générées → Impayés          │
              │       ↓                               │
              │  Paiement réel (physique)            │
              │       ↓                               │
              │  Enregistrement (Admin/Trésorier)    │
              │       ↓                               │
              │  Charge devient "Payé"               │
              └──────────────────────────────────────┘
```

---

## 12. Informations sur le Projet

- **Nom:** SmartSyndic
- **Type:** Application Web de Gestion de Syndic
- **Technologies:** Laravel 12 (Backend) + React (Frontend) + MySQL
- **Projet de Fin de Formation (PFF)**
- **Étudiante:** JOURCHI Imane
- **Encadrant:** Mr. AZILI Elmostafa
- **Date:** Février 2026