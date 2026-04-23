





Cahier des Charges
 Application Web de Gestion de Syndic 
SmartSyndic 







Version : 0.1 
Date de la dernière mise à jour : 10 février 2026

Rédigé par : JOURCHI Imane
Projet : Projet de Fin de Formation (PFF)
Encadrant : Mr. AZILI Elmostafa
SOMMAIRE

1.CONTEXTE ET OBJECTIFS
1.1.Contexte
1.2.Objectif Général
1.3.Objectifs Spécifiques
2.PRÉSENTATION GÉNÉRALE DU PROJET
2.1.Nom du Projet
2.2.Type d’Application
2.3.Public Cible
3.ACTEURS ET RÔLES
3.1 Administrateur
3.2 Trésorier
3.3 Propriétaire
4.FONCTIONNALITÉS DÉTAILLÉES
     4.1 Module d'Authentification et Autorisation
     4.2 Gestion des Charges et Paiements
     4.3 Gestion des Dépenses
4.4 Communication et Réclamations
4.5 Tableaux de Bord
4.6 Interface Utilisateur (UI/UX)
5.CONTRAINTES TECHNIQUES
     5.1 Technologies
     5.2 Contraintes de Conception
     5.3 Modélisation des Données
     5.4 Architecture Technique (API)
6.PLANNING DE DÉVELOPPEMENT
6.1 Phase 1 : Fondations 
 6.2 Phase 2 : Cœur Métier
6.3 Phase 3 : Interfaces Avancées
6.4 Phase 4 : Finalisation
7.LIVRABLES 
      7.1  Code Source Complet
      7.2 Application Fonctionnelle
7.3 Documentation
7.4 Diagrammes (Annexes Séparées)
7.5 Cahier de Tests
8.CRITÈRES D'ACCEPTATION
8.1 Critères Fonctionnels
8.2 Critères Techniques
9.ÉVOLUTIONS FUTURES
      9.1 Court Terme 
9.2 Moyen Terme
9.3 Long Terme

1.CONTEXTE ET OBJECTIFS

1.1Contexte
Au Maroc, la gestion des copropriétés repose majoritairement sur des outils traditionnels (Excel, papier, WhatsApp), ce qui entraîne :

Erreurs dans le calcul des charges
Retards de paiement mal suivis 
Manque de traçabilité des dépenses
Faible transparence financière
Communication dispersée
Perte de temps administratif

L’absence d’une solution centralisée moderne limite l’efficacité du syndic et génère des tensions avec les copropriétaires.

1.2 Objectif Général
Concevoir et développer une application web sécurisée permettant la gestion centralisée, transparente et automatisée d’une copropriété.

1.3 Objectifs Spécifiques

Automatiser la génération des cotisations mensuelles
Digitaliser le suivi des paiements
Centraliser les dépenses et justificatifs
Améliorer la communication interne
Générer des tableaux de bord financiers
Garantir la traçabilité complète des opérations

2.PRÉSENTATION GÉNÉRALE DU PROJET
2.1 Nom du Projet
SmartSyndic
2.2 Type d’Application
Application Web Responsive (accessible via navigateur)
2.3 Public Cible
Syndics professionnels
Copropriétés résidentielles
Résidences privées

3. ACTEURS ET RÔLES

3.1 Administrateur (Syndic)
Description : Gestionnaire principal responsable de la copropriété
Objectifs principaux et Permissions:
Gestion complète de l'application (utilisateurs, paramètres)
Calcul et génération des charges mensuelles
Validation des paiements et supervision financière
Gestion des réclamations et publication des annonces
Accès à tous les tableaux de bord et rapports

3.2 Trésorier
Description : Rôle intermédiaire avec accès financier uniquement. 
Objectifs principaux et Permissions  :
Enregistrer les dépenses
Enregistrer les paiements
Consulter les données financières
Générer des rapports financiers
Exporter en PDF/Excel

3.3 Propriétaire
Description : Possède un ou plusieurs appartements dans la copropriété  
Objectifs principaux et Permissions  :
Consultation de l’historique
Suivi de l'état de ses paiements
Dépôt et suivi de réclamations



4.FONCTIONNALITÉS DÉTAILLÉES

4.1 Module d'Authentification et Autorisation
Objectif : Gérer l'accès sécurisé à l'application selon les rôles

Fonctionnalités :
Connexion sécurisée avec email et mot de passe
Trois rôles distincts : Admin, Propriétaire, Trésorier
Tableaux de bord personnalisés selon le profil
Déconnexion et gestion de session
Protection des accès non autorisés

Interfaces :
Page de connexion unique
Redirection automatique vers le dashboard approprié
Indicateur visuel du rôle actif



4.2 Gestion des Charges et Paiements
Calcul des Charges :
Paramètres configurables :
Montant = cotisation mensuelle fixe
Génération : Manuelle ou automatique (par exemple, le 1er du mois).
Suivi des Paiements :
2 statuts de cotisation mensuelle : Non payé, Payé
Règles métier : Paiement global réparti sur les mois impayés (du plus ancien au plus récent)
Liste des impayés : Génération automatique, exportable (PDF/Excel)
Filtres : Par statut, date, appartement, propriétaire



4.3 Gestion des Dépenses
Objectif : Suivre et catégoriser les dépenses de la copropriété

Catégories de dépenses :
1. Personnel : Salaires du gardiennage, nettoyage
2. Entretien : Jardinage, réparations, maintenance
3. Services : Électricité commune, eau, ascenseur
4. Administratif : Fournitures de bureau, frais bancaires
5. Exceptionnel : Travaux votés en AG

Fonctionnalités :
Saisie des dépenses avec justificatifs (upload PDF/image)
Association à une catégorie et une période
(Optionnel) Répartition des dépenses sur les charges (évolution future)
Historique par catégorie et période
Budget prévisionnel vs réel


4.4 Communication et Réclamations
Objectif : Centraliser tous les échanges et signalements

Tableau d'Annonces :
Publication par l'administrateur uniquement
Categories : Information, Urgent, Social, Financier
Affichage chronologique inversé
Archive automatique

Messagerie Interne :
Communication Admin ↔ Propriétaire avec historique
Pièces jointes possibles (images, PDF)
Notifications visuelles pour nouveaux messages

Module Réclamations :
Formulaire de dépôt pour propriétaires
Suivi d'état : Ouvert → En cours → Résolu → Fermé
Historique et commentaires

4.5 Tableaux de Bord
Objectif : Fournir une vue synthétique et des indicateurs clés

Dashboard Administrateur :
Vue synthétique (taux recouvrement, montant impayés, statistiques)
Graphiques (évolution mensuelle, répartition paiements)
Dernières activités et alertes
Consulter état recettes et dépenses
Actions rapides (calculer, exporter, publier)

Espace Propriétaire :
Vue personnalisée des appartements possédés
Suivi de ses paiements
Historique complet des paiements
Consulter état recettes et dépenses

Espace Trésorier :
Affichage recettes et dépenses
Enregistrements des dépenses et recettes
Générer l’état

4.6 Interface Utilisateur (UI/UX)
Objectif : Assurer une expérience utilisateur simple, claire et efficace.

Caractéristiques :
Design moderne et épuré
Navigation intuitive
Tableaux interactifs avec filtres et recherche
Formulaires simples avec validation
Affichage clair des informations financières

Responsive :
Compatible mobile, tablette et desktop

5.CONTRAINTES TECHNIQUES

5.1 Technologies
Backend : PHP avec framework Laravel (architecture MVC)
Frontend : React.js 
Base de données : MySQL (relationnelle)
Serveur développement : XAMPP

5.2 Contraintes de Conception
Application web responsive (mobile first)
Interface en français
Sécurité : Authentification forte, protection injections, validation données
Code maintenable, documenté et commenté

5.3 Modélisation des Données
L’application repose sur une base de données relationnelle.

Principales entités :
Utilisateurs (Admin, Propriétaire, Trésorier)
Appartements
Charges
Paiements
Dépenses
Catégories de dépenses
Réclamations
Annonces

Relations principales :
Un propriétaire possède plusieurs appartements
Un appartement génère plusieurs charges
Une charge est associée à un paiement
Une dépense appartient à une catégorie
Un utilisateur peut créer plusieurs réclamations

La base de données sera normalisée afin d’assurer cohérence et performance.

5.4 Architecture Technique (API)

L’application adopte une architecture API REST avec séparation frontend/backend.

Backend (Laravel) :
Gestion des routes API sécurisées
Contrôleurs pour chaque module (paiements, dépenses, utilisateurs…)
Middleware pour gestion des rôles et authentification

Frontend (React) :
Consommation des API via Axios
Gestion des états (useState, useEffect)
Interface dynamique et responsive

Exemples d’API :
GET /api/charges
POST /api/paiements
GET /api/depenses
POST /api/reclamations

6.PLANNING DE DÉVELOPPEMENT

Durée totale: 4 semaines (28 jours )

6.1 Phase 1 : Fondations (Semaine 1) : 
Environnement et configuration
Modèles de données et migrations
Système d'authentification multi-rôles

6.2 Phase 2 : Cœur Métier (Semaine 2)
Module calcul des charges
Module suivi des paiements et statuts
Interface propriétaire (mes charges, paiements)

6.3 Phase 3 : Interfaces Avancées (Semaine 3)
Dashboard administrateur avec statistiques
Module communication (annonces, messagerie)
Module réclamations et suivi

6.4 Phase 4 : Finalisation (Semaine 4)
Tests fonctionnels et correction bugs
Données de démo réalistes
Documentation et préparation présentation

Jours de contingence : 2-3 jours buffer


7.LIVRABLES

7.1 Code Source Complet
Backend Laravel (app, database, routes)
Frontend React/HTML/CSS
Base de données MySQL (schéma + données test)


7.2 Application Fonctionnelle
Environnement local prêt (localhost:8000 / localhost:3000)

Comptes de test :
Admin : admin@syndic.ma / Admin123
Trésorier:   tresorier@syndic.ma / Tresorier123
Propriétaire : proprietaire@exemple.com / Proprio123

Données démo : 1 résidence, 12 appartements, historique 3 mois




7.3 Documentation
Guide d'installation et d'utilisation (PDF)
Documentation technique succincte
Présentation de soutenance (PowerPoint, 10-15 slides)
7.4 Diagrammes (Annexes Séparées)
Diagramme des Cas d'Utilisation (Use Cases)
Diagramme de Classes
Diagramme de GANTT (planning)
Diagramme PERT/Chemin Critique

7.5 Cahier de Tests
Scénarios de test pour fonctionnalités principales







8.CRITÈRES D'ACCEPTATION

8.1 Critères Fonctionnels
✓ Authentification multi-rôles fonctionnelle
✓ Calcul automatique des charges correct et configurable
✓ Suivi des paiements opérationnel (statuts, répartition, liste impayés)
✓ Modules communication fonctionnels (annonces, réclamations)
✓ Tableaux de bord avec données cohérentes
✓ Application responsive (mobile/desktop)

8.2 Critères Techniques
✓ Code structuré, commenté et maintenable
✓ Base de données normalisée (min. 8 tables)
✓ Sécurité de base implémentée
✓ Pas d'erreurs bloquantes
✓ Documentation complète et claire

9.ÉVOLUTIONS FUTURES

9.1 Court Terme 
Intégration paiement en ligne (CIB Pay, PayPlus)
Notifications par email/SMS automatisées
Module comptabilité avancé

9.2 Moyen Terme
Application mobile native (iOS/Android)
Gestion des Assemblées Générales (convocation, votes)
Marketplace prestataires

9.3 Long Terme
IoT et Smart Building (capteurs consommation)
Business Intelligence (tableaux de bord prédictifs)
API publique pour intégrations tierces





































Rédigé par : [JOURCHI imane]
Pour : Projet de Fin de Formation (PFF)
Établi le : [ / /2026]
Validé par : [Mr. AZILI elmostafa]