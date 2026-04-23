<?php

namespace Database\Seeders;

use App\Models\Proprietaire;
use App\Models\Immeuble;
use App\Models\Appartement;
use App\Models\Charge;
use App\Models\Paiement;
use App\Models\CategorieDepense;
use App\Models\Depense;
use App\Models\Annonce;
use App\Models\Reclamation;
use App\Models\Parametre;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = Proprietaire::create([
            'nom' => 'Admin System',
            'email' => 'admin.syndic@gmail.com',
            'password' => Hash::make('Admin123'),
            'telephone' => '0612345678',
            'adresse' => 'Casablanca, Maroc',
            'role' => 'admin',
            'status' => 'approved',
        ]);

        $tresorier = Proprietaire::create([
            'nom' => 'Tresorier System',
            'email' => 'tresorier.syndic@gmail.com',
            'password' => Hash::make('Tresorier123'),
            'telephone' => '0623456789',
            'adresse' => 'Rabat, Maroc',
            'role' => 'tresorier',
            'status' => 'approved',
        ]);

        $proprietaires = [];
        $noms = ['Ahmed Amrani', 'Fatima Sebti', 'Youssef Kadiri', 'Nadia Tahiri', 'Omar Idrissi', 'Samira Benali', 'Rachid Alaoui', 'Hind Cherkaoui', 'Bilal Ouazzani', 'Karima Berrada'];
        $emails = ['ahmed.amrani@gmail.com', 'fatima.sebti@email.com', 'youssef.kadiri@email.com', 'nadia.tahiri@email.com', 'omar.idrissi@email.com', 'samira.benali@email.com', 'rachid.alaoui@email.com', 'hind.cherkaoui@email.com', 'bilal.ouazzani@email.com', 'karima.berrada@email.com'];
        
        for ($i = 0; $i < 10; $i++) {
            $proprietaires[] = Proprietaire::create([
                'nom' => $noms[$i],
                'email' => $emails[$i],
                'password' => Hash::make('Proprio123'),
                'telephone' => '06' . rand(10000000, 99999999),
                'adresse' => 'Maroc',
                'role' => 'proprietaire',
                'status' => 'approved',
            ]);
        }

        $immeuble = Immeuble::create([
            'nom' => 'Résidence Les Jardins',
            'adresse' => '123 Boulevard Mohammed V, Casablanca',
            'nombre_etages' => 4,
        ]);

        $appartements = [];
        for ($etage = 1; $etage <= 4; $etage++) {
            for ($num = 1; $num <= 3; $num++) {
                $appartements[] = Appartement::create([
                    'immeuble_id' => $immeuble->id,
                    'numero' => str_pad($num, 2, '0', STR_PAD_LEFT) . $etage,
                    'etage' => "Étage $etage",
                    'surface' => rand(80, 150),
                    'statut' => 'occupe',
                ]);
            }
        }

        foreach ($appartements as $index => $appartement) {
            $proprietaire = $proprietaires[$index % count($proprietaires)];
            $appartement->proprietaires()->attach($proprietaire->id, [
                'date_acquisition' => now()->subMonths(rand(6, 24))
            ]);
        }

        Parametre::create([
            'cle' => 'montant_cotisation_mensuelle',
            'valeur' => '500',
            'description' => 'Montant de la cotisation mensuelle en dirhams',
        ]);

        Parametre::create([
            'cle' => 'nom_residence',
            'valeur' => 'Résidence Les Jardins',
            'description' => 'Nom de la résidence',
        ]);

        $mois = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
        $anneeActuelle = date('Y');

        foreach ($appartements as $appartement) {
            for ($m = 0; $m < 3; $m++) {
                $moisIndex = (int)date('n') - $m;
                $annee = $anneeActuelle;
                if ($moisIndex <= 0) {
                    $moisIndex += 12;
                    $annee--;
                }
                
                $charge = Charge::create([
                    'appartement_id' => $appartement->id,
                    'montant' => 500,
                    'mois' => $mois[$moisIndex - 1],
                    'annee' => $annee,
                    'statut' => $m > 0 ? 'paye' : (rand(0, 1) ? 'paye' : 'non_paye'),
                    'date_echeance' => now()->setDate($annee, $moisIndex, 10),
                ]);

                if ($charge->statut === 'paye') {
                    Paiement::create([
                        'charge_id' => $charge->id,
                        'montant' => $charge->montant,
                        'date_paiement' => now()->setDate($annee, $moisIndex, rand(5, 25)),
                        'mode_paiement' => ['virement', 'especes', 'cheque'][rand(0, 2)],
                        'reference' => 'PAY-' . strtoupper(uniqid()),
                    ]);
                }
            }
        }

        $categories = [
            ['nom' => 'Salaires Gardien', 'description' => 'Salaires du gardiennage', 'type' => 'personnel'],
            ['nom' => 'Salaires Nettoyage', 'description' => 'Salaires du personnel de nettoyage', 'type' => 'personnel'],
            ['nom' => 'Jardinage', 'description' => 'Entretien des espaces verts', 'type' => 'entretien'],
            ['nom' => 'Réparations', 'description' => 'Travaux de réparation', 'type' => 'entretien'],
            ['nom' => 'Ascenseur', 'description' => 'Maintenance de l\'ascenseur', 'type' => 'services'],
            ['nom' => 'Électricité Commune', 'description' => 'Consommation électrique commune', 'type' => 'services'],
            ['nom' => 'Eau Commune', 'description' => 'Consommation d\'eau commune', 'type' => 'services'],
            ['nom' => 'Fournitures Bureau', 'description' => 'Fournitures administratives', 'type' => 'administratif'],
            ['nom' => 'Frais Bancaires', 'description' => 'Frais de gestion bancaire', 'type' => 'administratif'],
            ['nom' => 'Travaux AG', 'description' => 'Travaux votés en assemblée générale', 'type' => 'exceptionnel'],
        ];

        foreach ($categories as $cat) {
            CategorieDepense::create($cat);
        }

        $descriptions = [
            'Salaire mensuel gardien' => 2500,
            'Salaire mensuel agent nettoyage' => 2000,
            'Entretien jardinage mensuel' => 800,
            'Réparation porte garage' => 450,
            'Maintenance ascenseur' => 600,
            'Électricité communs' => 350,
            'Eau communs' => 200,
            'Fournitures bureau' => 150,
            'Frais tenue compte' => 50,
        ];

        for ($m = 0; $m < 3; $m++) {
            $moisIndex = (int)date('n') - $m;
            $annee = $anneeActuelle;
            if ($moisIndex <= 0) {
                $moisIndex += 12;
                $annee--;
            }

            foreach ($descriptions as $desc => $montant) {
                Depense::create([
                    'categorie_depense_id' => rand(1, 10),
                    'user_id' => $tresorier->id,
                    'description' => $desc,
                    'montant' => $montant + rand(-50, 50),
                    'date_depense' => now()->setDate($annee, $moisIndex, rand(1, 28)),
                    'mois' => $mois[$moisIndex - 1],
                    'annee' => $annee,
                ]);
            }
        }

        Annonce::create([
            'user_id' => $admin->id,
            'titre' => 'Bienvenue dans SmartSyndic',
            'contenu' => 'Bienvenue dans notre nouvelle application de gestion de copropriété. Vous pouvez désormais suivre vos charges, paiements et communications facilement.',
            'categorie' => 'information',
        ]);

        Annonce::create([
            'user_id' => $admin->id,
            'titre' => 'Maintenance Ascenseur',
            'contenu' => 'L\'ascenseur sera en maintenance le samedi prochain de 9h à 14h. Merci de votre compréhension.',
            'categorie' => 'urgent',
        ]);

        Annonce::create([
            'user_id' => $tresorier->id,
            'titre' => 'Bilan Financier 2025',
            'contenu' => 'Le bilan financier de l\'année 2025 est disponible. Vous pouvez le consulter dans votre espace.',
            'categorie' => 'financier',
        ]);

        Reclamation::create([
            'proprietaire_id' => $proprietaires[0]->id,
            'sujet' => 'Fuite d\'eau dans le plafond',
            'description' => 'Une fuite d\'eau a été constatée dans le plafond de ma salle de bain. Merci d\'intervenir rapidement.',
            'statut' => 'en_cours',
            'priorite' => 'haute',
            'appartement_id' => $appartements[0]->id,
        ]);

        Reclamation::create([
            'proprietaire_id' => $proprietaires[1]->id,
            'sujet' => 'Bruit excessif le soir',
            'description' => 'Des bruits excessifs sont constatés après 22h dans l\'appartement du dessus.',
            'statut' => 'resolu',
            'priorite' => 'moyenne',
            'appartement_id' => $appartements[1]->id,
        ]);

        Reclamation::create([
            'proprietaire_id' => $proprietaires[2]->id,
            'sujet' => 'Porte d\'entrée cassée',
            'description' => 'La porte d\'entrée de l\'immeuble ne ferme plus correctement.',
            'statut' => 'ouvert',
            'priorite' => 'urgente',
        ]);

        $this->command->info('Base de données seeded avec succès!');
        $this->command->info('Comptes de test:');
        $this->command->info('Admin: admin.syndic@gmail.com / Admin123');
        $this->command->info('Trésorier: tresorier.syndic@gmail.com / Tresorier123');
        $this->command->info('Propriétaire: proprietaire.syndic@gmail.com / Proprio123');
    }
}
