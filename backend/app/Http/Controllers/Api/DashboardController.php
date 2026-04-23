<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Charge;
use App\Models\Paiement;
use App\Models\Depense;
use App\Models\Reclamation;
use App\Models\Appartement;
use App\Models\Proprietaire;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class DashboardController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('auth:sanctum'),
        ];
    }

    public function index(Request $request)
    {
        if ($request->user()->isProprietaire()) {
            return $this->dashboardProprietaire($request);
        } elseif ($request->user()->isTresorier()) {
            return $this->dashboardTresorier($request);
        }
        
        return $this->dashboardAdmin($request);
    }

    private function dashboardAdmin(Request $request)
    {
        $anneeActuelle = date('Y');
        $moisActuel = date('n');
        $moisFr = $this->getMoisFrancais($moisActuel);

        $totalAppartements = Appartement::count();
        $totalProprietaires = Proprietaire::where('role', 'proprietaire')->where('status', 'approved')->count();

        // Charges de l'année (ce que les propriétaires doivent)
        $chargesTotal = Charge::where('annee', $anneeActuelle)->sum('montant');
        $chargesNonPayees = Charge::where('annee', $anneeActuelle)->sum('montant_restant');
        $chargesNonPayeesCount = Charge::where('annee', $anneeActuelle)->whereIn('statut', ['non_paye', 'partiel'])->count();
        
        // Recettes réelles = Somme des paiements effectués
        $recettesTotal = Paiement::whereYear('date_paiement', $anneeActuelle)->sum('montant');
        
        // Recettes du mois en cours
        $recettesMoisActuel = Paiement::whereYear('date_paiement', $anneeActuelle)
            ->whereMonth('date_paiement', $moisActuel)
            ->sum('montant');

        // Dépenses de l'année
        $depensesTotal = Depense::where('annee', $anneeActuelle)->sum('montant');
        
        // Dépenses du mois en cours
        $depensesMoisActuel = Depense::where('annee', $anneeActuelle)
            ->where('mois', $moisFr)
            ->sum('montant');

        // Taux de recouvrement = ce qui a été payé / ce qui est dû
        $tauxRecouvrement = $chargesTotal > 0 ? round(($recettesTotal / $chargesTotal) * 100, 2) : 0;

        // Solde = Total Recettes - Total Dépenses
        $soldeActuel = $recettesTotal - $depensesTotal;

        $reclamationsOuvertes = Reclamation::whereIn('statut', ['ouvert', 'en_cours'])->count();
        $reclamationsResolues = Reclamation::where('statut', 'resolu')->count();

        // Recettes mensuelles (paiements par mois)
        $recettesMensuelles = Paiement::select(
            DB::raw('MONTH(date_paiement) as mois_num'),
            DB::raw('MONTHNAME(date_paiement) as mois'),
            DB::raw('SUM(montant) as total')
        )
            ->whereYear('date_paiement', $anneeActuelle)
            ->groupBy(DB::raw('MONTH(date_paiement)'))
            ->groupBy(DB::raw('MONTHNAME(date_paiement)'))
            ->orderBy(DB::raw('MONTH(date_paiement)'))
            ->get();

        // Dépenses par type
        $depensesParType = Depense::join('categorie_depenses', 'depenses.categorie_depense_id', '=', 'categorie_depenses.id')
            ->where('depenses.annee', $anneeActuelle)
            ->select('categorie_depenses.type', DB::raw('SUM(depenses.montant) as total'))
            ->groupBy('categorie_depenses.type')
            ->get();

        // Dernières transactions (paiements et dépenses récents)
        $dernieresRecettes = Paiement::with(['charge.appartement.immeuble', 'charge.appartement.proprietaires'])
            ->orderBy('created_at', 'desc')
            ->limit(3)
            ->get();
            
        $dernieresDepenses = Depense::with('categorie')
            ->where('annee', $anneeActuelle)
            ->orderBy('created_at', 'desc')
            ->limit(3)
            ->get();

        // Demandes d'accès en attente
        $demandesAcces = Proprietaire::where('status', 'pending')->count();

        return response()->json([
            'success' => true,
            'data' => [
                'synthese' => [
                    'total_appartements' => $totalAppartements,
                    'total_proprietaires' => $totalProprietaires,
                    'charges_total_annee' => $chargesTotal,
                    'charges_impayees_count' => $chargesNonPayeesCount,
                    'charges_impayees_montant' => $chargesNonPayees,
                    'recettes_annee' => $recettesTotal,
                    'recettes_mois' => $recettesMoisActuel,
                    'depenses_annee' => $depensesTotal,
                    'depenses_mois' => $depensesMoisActuel,
                    'taux_recouvrement' => $tauxRecouvrement,
                    'solde' => $soldeActuel,
                    'mois_actuel' => $moisFr,
                    'annee_actuelle' => $anneeActuelle,
                ],
                'reclamations' => [
                    'ouvertes' => $reclamationsOuvertes,
                    'resolues' => $reclamationsResolues,
                ],
                'demandes_acces' => $demandesAcces,
                'graphiques' => [
                    'recettes_mensuelles' => $recettesMensuelles,
                    'depenses_par_type' => $depensesParType,
                ],
                'dernieres_recettes' => $dernieresRecettes,
                'dernieres_depenses' => $dernieresDepenses,
            ]
        ]);
    }

    private function dashboardProprietaire(Request $request)
    {
        $user = $request->user();
        $anneeActuelle = date('Y');

        $appartements = $user->appartements()->with('immeuble')->get();

        $charges = Charge::whereHas('appartement.proprietaires', function($q) use ($user) {
            $q->where('proprietaires.id', $user->id);
        })
            ->with(['appartement.immeuble', 'paiements'])
            ->orderBy('annee', 'desc')
            ->orderByRaw("FIELD(mois, 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre')")
            ->limit(12)
            ->get();

        $totalImpayes = Charge::whereHas('appartement.proprietaires', function($q) use ($user) {
            $q->where('proprietaires.id', $user->id);
        })
            ->sum('montant_restant');

        $totalPaye = Charge::whereHas('appartement.proprietaires', function($q) use ($user) {
            $q->where('proprietaires.id', $user->id);
        })
            ->sum('montant_paye');

        $nombreMoisPayes = Charge::whereHas('appartement.proprietaires', function($q) use ($user) {
            $q->where('proprietaires.id', $user->id);
        })
            ->where('statut', 'paye')
            ->count();

        $nombreMoisImpayes = Charge::whereHas('appartement.proprietaires', function($q) use ($user) {
            $q->where('proprietaires.id', $user->id);
        })
            ->whereIn('statut', ['non_paye', 'partiel'])
            ->count();

        $reclamations = Reclamation::where('proprietaire_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();

        $recettesAnnee = Paiement::whereYear('date_paiement', $anneeActuelle)->sum('montant');
        $depensesAnnee = Depense::where('annee', $anneeActuelle)->sum('montant');

        return response()->json([
            'success' => true,
            'data' => [
                'appartements' => $appartements,
                'charges' => $charges,
                'total_impayes' => $totalImpayes,
                'total_paye' => $totalPaye,
                'nombre_mois_payes' => $nombreMoisPayes,
                'nombre_mois_impayes' => $nombreMoisImpayes,
                'reclamations' => $reclamations,
                'etat_financier' => [
                    'recettes_annee' => $recettesAnnee,
                    'depenses_annee' => $depensesAnnee,
                    'solde' => $recettesAnnee - $depensesAnnee,
                ]
            ]
        ]);
    }

    private function dashboardTresorier(Request $request)
    {
        $anneeActuelle = date('Y');
        $moisActuel = date('n');
        $moisFr = $this->getMoisFrancais($moisActuel);

        // Financial Totals
        $recettesTotal = Paiement::whereYear('date_paiement', $anneeActuelle)->sum('montant');
        $depensesTotal = Depense::where('annee', $anneeActuelle)->sum('montant');
        
        $chargesTotal = Charge::where('annee', $anneeActuelle)->sum('montant');
        $tauxRecouvrement = $chargesTotal > 0 ? round(($recettesTotal / $chargesTotal) * 100, 2) : 0;

        // Monthly Data for Charts
        $recettesMensuelles = Paiement::select(
            DB::raw('MONTH(date_paiement) as mois_num'),
            DB::raw('SUM(montant) as total')
        )
            ->whereYear('date_paiement', $anneeActuelle)
            ->groupBy(DB::raw('MONTH(date_paiement)'))
            ->orderBy(DB::raw('MONTH(date_paiement)'))
            ->get();

        $depensesParType = Depense::join('categorie_depenses', 'depenses.categorie_depense_id', '=', 'categorie_depenses.id')
            ->where('depenses.annee', $anneeActuelle)
            ->select('categorie_depenses.type', DB::raw('SUM(depenses.montant) as total'))
            ->groupBy('categorie_depenses.type')
            ->get();

        // Recent Transactions
        $recettesRecentes = Paiement::with(['charge.appartement.immeuble', 'charge.appartement.proprietaires'])
            ->orderBy('date_paiement', 'desc')
            ->limit(10)
            ->get();

        $depensesRecentes = Depense::with('categorie')
            ->where('annee', $anneeActuelle)
            ->orderBy('date_depense', 'desc')
            ->limit(10)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'synthese' => [
                    'recettes_annee' => $recettesTotal,
                    'depenses_annee' => $depensesTotal,
                    'solde' => $recettesTotal - $depensesTotal,
                    'taux_recouvrement' => $tauxRecouvrement,
                    'annee_actuelle' => $anneeActuelle,
                ],
                'graphiques' => [
                    'recettes_mensuelles' => $recettesMensuelles,
                    'depenses_par_type' => $depensesParType,
                ],
                'charges_recentes' => $recettesRecentes, // Used by ActivityTable component
                'recettes_recentes' => $recettesRecentes,
                'depenses_recentes' => $depensesRecentes,
            ]
        ]);
    }

    public function etatFinancier(Request $request)
    {
        $annee = $request->has('annee') ? $request->annee : date('Y');

        $recettes = Paiement::whereYear('date_paiement', $annee)
            ->select(
                DB::raw('MONTH(date_paiement) as mois'),
                DB::raw('SUM(montant) as total')
            )
            ->groupBy(DB::raw('MONTH(date_paiement)'))
            ->orderBy(DB::raw('MONTH(date_paiement)'))
            ->get();

        $depenses = Depense::where('annee', $annee)
            ->select('mois', DB::raw('SUM(montant) as total'))
            ->groupBy('mois')
            ->get();

        $chargesNonPayees = Charge::where('annee', $annee)
            ->where('statut', 'non_paye')
            ->select('mois', DB::raw('SUM(montant) as total'))
            ->groupBy('mois')
            ->get();

        $totalRecettes = $recettes->sum('total');
        $totalDepenses = $depenses->sum('total');

        return response()->json([
            'success' => true,
            'data' => [
                'annee' => $annee,
                'recettes' => $recettes,
                'depenses' => $depenses,
                'charges_impayees' => $chargesNonPayees,
                'totaux' => [
                    'recettes' => $totalRecettes,
                    'depenses' => $totalDepenses,
                    'solde' => $totalRecettes - $totalDepenses,
                ]
            ]
        ]);
    }

    private function getMoisFrancais($month)
    {
        $mois = ['', 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 
                 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
        return $mois[$month];
    }
}
