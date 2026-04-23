<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Charge;
use App\Models\Appartement;
use App\Models\Parametre;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Carbon\Carbon;

class ChargeController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('auth:sanctum'),
        ];
    }

    public function index(Request $request)
    {
        $query = Charge::with(['appartement.proprietaires', 'paiements']);

        if ($request->has('appartement_id')) {
            $query->where('appartement_id', $request->appartement_id);
        }

        if ($request->has('statut')) {
            $query->where('statut', $request->statut);
        }

        if ($request->has('mois')) {
            $query->where('mois', $request->mois);
        }

        if ($request->has('annee')) {
            $query->where('annee', $request->annee);
        }

        if ($request->has('proprietaire_id')) {
            $query->whereHas('appartement.proprietaires', function($q) use ($request) {
                $q->where('proprietaires.id', $request->proprietaire_id);
            });
        }

        if ($request->has('for_current_user') && $request->for_current_user) {
            $user = $request->user();
            if ($user->isProprietaire()) {
                $appartementIds = $user->appartements()->pluck('appartements.id')->toArray();
                $query->whereIn('appartement_id', $appartementIds);
            }
        }

        $charges = $query->orderBy('annee', 'desc')
            ->orderByRaw("FIELD(mois, 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre')")
            ->get();

        return response()->json([
            'success' => true,
            'data' => $charges
        ]);
    }

    public function mesCharges(Request $request)
    {
        $user = $request->user();
        
        if (!$user->isProprietaire()) {
            return response()->json([
                'success' => false,
                'message' => 'Accès réservé aux propriétaires'
            ], 403);
        }

        $appartementIds = $user->appartements()->pluck('appartements.id')->toArray();

        $query = Charge::with(['appartement', 'paiements'])
            ->whereIn('appartement_id', $appartementIds);

        if ($request->has('statut')) {
            $query->where('statut', $request->statut);
        }

        if ($request->has('annee')) {
            $query->where('annee', $request->annee);
        }

        if ($request->has('mois')) {
            $query->where('mois', $request->mois);
        }

        $charges = $query->orderBy('annee', 'desc')
            ->orderByRaw("FIELD(mois, 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre')")
            ->get();

        $totalDu = $charges->sum('montant_restant');
        $totalPaye = $charges->sum('montant_paye');

        $paiementsParMois = $charges->groupBy(function($charge) {
            return $charge->annee . '-' . $charge->mois;
        })->map(function($group) {
            return [
                'annee' => $group->first()->annee,
                'mois' => $group->first()->mois,
                'paye' => $group->every(function($c) { return $c->statut === 'paye'; }),
                'partiel' => $group->some(function($c) { return $c->statut === 'partiel'; }),
                'montant_total' => $group->sum('montant'),
                'montant_restant' => $group->sum('montant_restant')
            ];
        })->values();

        return response()->json([
            'success' => true,
            'data' => [
                'charges' => $charges,
                'resume' => [
                    'total_du' => $totalDu,
                    'total_paye' => $totalPaye,
                    'nombre_payes' => $charges->where('statut', 'paye')->count(),
                    'nombre_impayes' => $charges->whereIn('statut', ['non_paye', 'partiel'])->count(),
                    'nombre_partiels' => $charges->where('statut', 'partiel')->count()
                ],
                'paiements_par_mois' => $paiementsParMois
            ]
        ]);
    }

    public function store(Request $request)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'appartement_id' => 'required|exists:appartements,id',
            'montant' => 'required|numeric|min:0',
            'mois' => 'required|in:Janvier,Février,Mars,Avril,Mai,Juin,Juillet,Août,Septembre,Octobre,Novembre,Décembre',
            'annee' => 'required|integer|min:2020',
            'date_echeance' => 'nullable|date',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $data = $request->all();
        $data['montant_restant'] = $data['montant'];
        $data['montant_paye'] = 0;
        $data['statut'] = 'non_paye';

        $charge = Charge::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Charge créée',
            'data' => $charge
        ], 201);
    }

    public function show($id)
    {
        $charge = Charge::with(['appartement.immeuble', 'appartement.proprietaires', 'paiements'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $charge
        ]);
    }

    public function update(Request $request, $id)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $charge = Charge::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'montant' => 'sometimes|numeric|min:0',
            'statut' => 'sometimes|in:non_paye,paye,partiel',
            'date_echeance' => 'nullable|date',
            'montant_paye' => 'sometimes|numeric|min:0',
            'montant_restant' => 'sometimes|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $charge->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Charge mise à jour',
            'data' => $charge
        ]);
    }

    public function destroy(Request $request, $id)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $charge = Charge::findOrFail($id);
        $charge->delete();

        return response()->json([
            'success' => true,
            'message' => 'Charge supprimée'
        ]);
    }

    public function generer(Request $request)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'mois' => 'required|in:Janvier,Février,Mars,Avril,Mai,Juin,Juillet,Août,Septembre,Octobre,Novembre,Décembre',
            'annee' => 'required|integer|min:2020',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $montantCotisation = Parametre::getValeur('montant_cotisation_mensuelle', 500);
        $appartements = Appartement::where('statut', 'occupe')->get();

        $chargesCrees = 0;
        foreach ($appartements as $appartement) {
            $existante = Charge::where('appartement_id', $appartement->id)
                ->where('mois', $request->mois)
                ->where('annee', $request->annee)
                ->first();

            if (!$existante) {
                Charge::create([
                    'appartement_id' => $appartement->id,
                    'montant' => $montantCotisation,
                    'montant_paye' => 0,
                    'montant_restant' => $montantCotisation,
                    'mois' => $request->mois,
                    'annee' => $request->annee,
                    'statut' => 'non_paye',
                    'date_echeance' => Carbon::createFromDate($request->annee, $this->getMoisNumero($request->mois), 10),
                ]);
                $chargesCrees++;
            }
        }

        return response()->json([
            'success' => true,
            'message' => "$chargesCrees charges générées",
            'data' => ['charges_creees' => $chargesCrees]
        ]);
    }

    public function impayes(Request $request)
    {
        $query = Charge::with(['appartement.immeuble', 'appartement.proprietaires'])
            ->where('statut', 'non_paye');

        if ($request->has('annee')) {
            $query->where('annee', $request->annee);
        }

        $charges = $query->orderBy('annee', 'desc')
            ->orderByRaw("FIELD(mois, 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre')")
            ->get();

        return response()->json([
            'success' => true,
            'data' => $charges
        ]);
    }

    private function getMoisNumero($mois)
    {
        $moisNums = [
            'Janvier' => 1, 'Février' => 2, 'Mars' => 3, 'Avril' => 4,
            'Mai' => 5, 'Juin' => 6, 'Juillet' => 7, 'Août' => 8,
            'Septembre' => 9, 'Octobre' => 10, 'Novembre' => 11, 'Décembre' => 12
        ];
        return $moisNums[$mois];
    }
}
