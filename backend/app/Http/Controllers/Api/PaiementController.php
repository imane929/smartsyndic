<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Paiement;
use App\Models\Charge;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class PaiementController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('auth:sanctum'),
        ];
    }

    public function index(Request $request)
    {
        $query = Paiement::with(['charge.appartement.immeuble', 'charge.appartement.proprietaires']);

        if ($request->has('charge_id')) {
            $query->where('charge_id', $request->charge_id);
        }

        if ($request->has('mode_paiement')) {
            $query->where('mode_paiement', $request->mode_paiement);
        }

        if ($request->has('date_debut')) {
            $query->where('date_paiement', '>=', $request->date_debut);
        }

        if ($request->has('date_fin')) {
            $query->where('date_paiement', '<=', $request->date_fin);
        }

        if ($request->has('annee')) {
            $query->whereYear('date_paiement', $request->annee);
        }

        if ($request->has('for_current_user') && $request->for_current_user) {
            $user = $request->user();
            if ($user->isProprietaire()) {
                $appartementIds = $user->appartements()->pluck('appartements.id')->toArray();
                $query->whereHas('charge', function($q) use ($appartementIds) {
                    $q->whereIn('appartement_id', $appartementIds);
                });
            }
        }

        if ($request->has('proprietaire_id')) {
            $query->whereHas('charge.appartement.proprietaires', function($q) use ($request) {
                $q->where('proprietaires.id', $request->proprietaire_id);
            });
        }

        $paiements = $query->orderBy('date_paiement', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $paiements
        ]);
    }

    public function mesPaiements(Request $request)
    {
        $user = $request->user();
        
        if (!$user->isProprietaire()) {
            return response()->json([
                'success' => false,
                'message' => 'Accès réservé aux propriétaires'
            ], 403);
        }

        $appartementIds = $user->appartements()->pluck('appartements.id')->toArray();

        $query = Paiement::with(['charge.appartement'])
            ->whereHas('charge', function($q) use ($appartementIds) {
                $q->whereIn('appartement_id', $appartementIds);
            });

        if ($request->has('annee')) {
            $query->whereYear('date_paiement', $request->annee);
        }

        $paiements = $query->orderBy('date_paiement', 'desc')->get();

        $total = $paiements->sum('montant');

        return response()->json([
            'success' => true,
            'data' => [
                'paiements' => $paiements,
                'resume' => [
                    'total' => $total,
                    'nombre' => $paiements->count()
                ]
            ]
        ]);
    }

    public function store(Request $request)
    {
        if (!$request->user()->isAdmin() && !$request->user()->isTresorier()) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'charge_id' => 'required|exists:charges,id',
            'montant' => 'required|numeric|min:0.01',
            'date_paiement' => 'required|date',
            'mode_paiement' => 'required|in:especes,virement,cheque,carte_bancaire',
            'reference' => 'nullable|string|max:100',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $charge = Charge::findOrFail($request->charge_id);
        
        if ($charge->statut === 'paye') {
            return response()->json([
                'success' => false,
                'message' => 'Cette charge est déjà payée'
            ], 400);
        }

        if ($request->montant > $charge->montant_restant) {
            return response()->json([
                'success' => false,
                'message' => 'Le montant dépasse le reste à payer (' . $charge->montant_restant . ' DH)'
            ], 400);
        }

        DB::beginTransaction();
        try {
            $paiement = Paiement::create($request->all());
            
            $charge->montant_paye += $request->montant;
            $charge->montant_restant -= $request->montant;
            
            if ($charge->montant_restant <= 0) {
                $charge->statut = 'paye';
            } else {
                $charge->statut = 'partiel';
            }
            $charge->save();

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Paiement enregistré',
                'data' => $paiement->load('charge')
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du paiement'
            ], 500);
        }
    }

    public function payerMultiMois(Request $request)
    {
        $user = $request->user();

        // Si c'est un propriétaire, on vérifie que les charges lui appartiennent
        if ($user->isProprietaire()) {
            $appartementIds = $user->appartements()->pluck('appartements.id')->toArray();
            $ownedChargesCount = Charge::whereIn('id', $request->charge_ids)
                ->whereIn('appartement_id', $appartementIds)
                ->count();
            
            if ($ownedChargesCount !== count($request->charge_ids)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Certaines charges ne vous appartiennent pas'
                ], 403);
            }
        } elseif (!$user->isAdmin() && !$user->isTresorier()) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'charge_ids' => 'required|array|min:1',
            'charge_ids.*' => 'required|exists:charges,id',
            'montant_total' => 'required|numeric|min:0.01',
            'date_paiement' => 'required|date',
            'mode_paiement' => 'required|in:especes,virement,cheque,carte_bancaire',
            'reference' => 'nullable|string|max:100',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $charges = Charge::whereIn('id', $request->charge_ids)
            ->whereIn('statut', ['non_paye', 'partiel'])
            ->orderBy('annee', 'asc')
            ->orderByRaw("FIELD(mois, 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre')")
            ->get();

        if ($charges->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'Aucune charge non payée trouvée'
            ], 400);
        }

        DB::beginTransaction();
        try {
            $result = $this->distributePayment(
                $request->montant_total,
                $charges,
                $request->date_paiement,
                $request->mode_paiement,
                $request->reference,
                $request->notes . " | Multi-mois"
            );

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => count($result['paiements']) . ' paiement(s) enregistré(s)',
                'data' => $result
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du paiement'
            ], 500);
        }
    }

    public function payerProprietaire(Request $request)
    {
        if (!$request->user()->isAdmin() && !$request->user()->isTresorier()) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'proprietaire_id' => 'required|exists:proprietaires,id',
            'montant' => 'required|numeric|min:0.01',
            'date_paiement' => 'required|date',
            'mode_paiement' => 'required|in:especes,virement,cheque,carte_bancaire',
            'reference' => 'nullable|string|max:100',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $proprietaire = \App\Models\Proprietaire::findOrFail($request->proprietaire_id);
        $appartementIds = $proprietaire->appartements()->pluck('appartements.id')->toArray();

        $chargesImpayees = Charge::whereIn('appartement_id', $appartementIds)
            ->whereIn('statut', ['non_paye', 'partiel'])
            ->orderBy('annee', 'asc')
            ->orderByRaw("FIELD(mois, 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre')")
            ->get();

        if ($chargesImpayees->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'Ce propriétaire n\'a aucune charge impayée'
            ], 400);
        }

        DB::beginTransaction();
        try {
            $result = $this->distributePayment(
                $request->montant,
                $chargesImpayees,
                $request->date_paiement,
                $request->mode_paiement,
                $request->reference,
                $request->notes . " | Propriétaire: " . $proprietaire->nom
            );

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => count($result['paiements']) . ' mois impacté(s)',
                'data' => [
                    'paiements' => $result['paiements'],
                    'mois_payes' => $result['mois_traites'],
                    'montant_total' => $request->montant - $result['surplus'],
                    'montant_restant' => $result['surplus'],
                    'proprietaire' => $proprietaire->nom
                ]
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du paiement'
            ], 500);
        }
    }

    private function distributePayment($amount, $charges, $date_paiement, $mode_paiement, $reference, $notes_base)
    {
        $montantRestant = $amount;
        $paiementsCrees = [];
        $moisTraites = [];

        foreach ($charges as $charge) {
            if ($montantRestant <= 0.001) break;

            $aPayerSurCetteCharge = min($charge->montant_restant, $montantRestant);

            if ($aPayerSurCetteCharge <= 0.001) continue;

            $paiement = Paiement::create([
                'charge_id' => $charge->id,
                'montant' => $aPayerSurCetteCharge,
                'date_paiement' => $date_paiement,
                'mode_paiement' => $mode_paiement,
                'reference' => $reference,
                'notes' => ($notes_base ?? '') . " | Règlement partiel/total {$charge->mois} {$charge->annee}",
            ]);

            $charge->montant_paye += $aPayerSurCetteCharge;
            $charge->montant_restant -= $aPayerSurCetteCharge;

            if ($charge->montant_restant <= 0.001) {
                $charge->statut = 'paye';
                $charge->montant_restant = 0; // Fix floating point
            } else {
                $charge->statut = 'partiel';
            }
            $charge->save();

            $paiementsCrees[] = $paiement;
            $moisTraites[] = [
                'mois' => $charge->mois,
                'annee' => $charge->annee,
                'montant_applique' => $aPayerSurCetteCharge,
                'nouveau_statut' => $charge->statut,
                'restant_sur_charge' => $charge->montant_restant
            ];

            $montantRestant -= $aPayerSurCetteCharge;
        }

        return [
            'paiements' => $paiementsCrees,
            'mois_traites' => $moisTraites,
            'surplus' => round($montantRestant, 2)
        ];
    }

    public function show($id)
    {
        $paiement = Paiement::with(['charge.appartement.immeuble', 'charge.appartement.proprietaires'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $paiement
        ]);
    }

    public function update(Request $request, $id)
    {
        if (!$request->user()->isAdmin() && !$request->user()->isTresorier()) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $paiement = Paiement::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'montant' => 'sometimes|numeric|min:0',
            'date_paiement' => 'sometimes|date',
            'mode_paiement' => 'sometimes|in:especes,virement,cheque,carte_bancaire',
            'reference' => 'nullable|string|max:100',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $paiement->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Paiement mis à jour',
            'data' => $paiement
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

        $paiement = Paiement::findOrFail($id);
        $charge = $paiement->charge;
        
        DB::beginTransaction();
        try {
            $paiement->delete();
            $charge->update(['statut' => 'non_paye']);
            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Paiement supprimé'
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression'
            ], 500);
        }
    }

    public function statistiques(Request $request)
    {
        $query = Paiement::query();

        if ($request->has('annee')) {
            $query->whereYear('date_paiement', $request->annee);
        }

        if ($request->has('mois')) {
            $query->whereMonth('date_paiement', $request->mois);
        }

        $total = $query->sum('montant');
        $count = $query->count();

        $parMode = Paiement::select('mode_paiement', DB::raw('SUM(montant) as total, COUNT(*) as count'))
            ->groupBy('mode_paiement')
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'total' => $total,
                'nombre_paiements' => $count,
                'par_mode_paiement' => $parMode
            ]
        ]);
    }
}
