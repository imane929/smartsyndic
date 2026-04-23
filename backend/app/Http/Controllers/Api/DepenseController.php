<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Depense;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Carbon\Carbon;

class DepenseController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('auth:sanctum'),
        ];
    }

    public function index(Request $request)
    {
        $query = Depense::with(['categorie', 'user']);

        if ($request->has('categorie_depense_id')) {
            $query->where('categorie_depense_id', $request->categorie_depense_id);
        }

        if ($request->has('mois')) {
            $query->where('mois', $request->mois);
        }

        if ($request->has('annee')) {
            $query->where('annee', $request->annee);
        }

        if ($request->has('date_debut')) {
            $query->whereDate('date_depense', '>=', $request->date_debut);
        }

        if ($request->has('date_fin')) {
            $query->whereDate('date_depense', '<=', $request->date_fin);
        }

        if ($request->has('montant_min')) {
            $query->where('montant', '>=', $request->montant_min);
        }

        if ($request->has('montant_max')) {
            $query->where('montant', '<=', $request->montant_max);
        }

        if ($request->has('immeuble_id')) {
            $query->where('immeuble_id', $request->immeuble_id);
        }

        if ($request->has('type')) {
            $query->whereHas('categorie', function($q) use ($request) {
                $q->where('type', $request->type);
            });
        }

        $depenses = $query->orderBy('date_depense', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $depenses
        ]);
    }

    public function store(Request $request)
    {
        if (!$request->user()->isTresorier()) {
            return response()->json([
                'success' => false,
                'message' => 'Seul le trésorier peut enregistrer les dépenses'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'categorie_depense_id' => 'required|exists:categorie_depenses,id',
            'immeuble_id' => 'nullable|exists:immeubles,id',
            'description' => 'required|string|max:500',
            'montant' => 'required|numeric|min:0',
            'date_depense' => 'required|date',
            'justificatif' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $dateDepense = Carbon::parse($request->date_depense);
        $mois = $this->getMoisFrancais($dateDepense->month);
        $annee = $dateDepense->year;

        $data = $request->except('justificatif');
        $data['mois'] = $mois;
        $data['annee'] = $annee;
        $data['user_id'] = $request->user()->id;

        if ($request->hasFile('justificatif')) {
            $path = $request->file('justificatif')->store('justificatifs', 'public');
            $data['justificatif'] = $path;
        }

        $depense = Depense::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Dépense créée',
            'data' => $depense->load('categorie')
        ], 201);
    }

    public function show($id)
    {
        $depense = Depense::with(['categorie', 'user'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $depense
        ]);
    }

    public function update(Request $request, $id)
    {
        if (!$request->user()->isTresorier()) {
            return response()->json([
                'success' => false,
                'message' => 'Seul le trésorier peut modifier les dépenses'
            ], 403);
        }

        $depense = Depense::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'categorie_depense_id' => 'sometimes|exists:categorie_depenses,id',
            'immeuble_id' => 'nullable|exists:immeubles,id',
            'description' => 'sometimes|string|max:500',
            'montant' => 'sometimes|numeric|min:0',
            'date_depense' => 'sometimes|date',
            'justificatif' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $data = $request->except('justificatif');

        if ($request->has('date_depense')) {
            $dateDepense = Carbon::parse($request->date_depense);
            $data['mois'] = $this->getMoisFrancais($dateDepense->month);
            $data['annee'] = $dateDepense->year;
        }

        if ($request->hasFile('justificatif')) {
            if ($depense->justificatif) {
                Storage::disk('public')->delete($depense->justificatif);
            }
            $path = $request->file('justificatif')->store('justificatifs', 'public');
            $data['justificatif'] = $path;
        }

        $depense->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Dépense mise à jour',
            'data' => $depense->load('categorie')
        ]);
    }

    public function destroy(Request $request, $id)
    {
        if (!$request->user()->isTresorier() && !$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Seul le trésorier peut supprimer les dépenses'
            ], 403);
        }

        $depense = Depense::findOrFail($id);

        if ($depense->justificatif) {
            Storage::disk('public')->delete($depense->justificatif);
        }

        $depense->delete();

        return response()->json([
            'success' => true,
            'message' => 'Dépense supprimée'
        ]);
    }

    public function statistiques(Request $request)
    {
        $query = Depense::with('categorie');

        if ($request->has('annee')) {
            $query->where('annee', $request->annee);
        }

        if ($request->has('mois')) {
            $query->where('mois', $request->mois);
        }

        $total = $query->sum('montant');

        $parCategorie = Depense::select('categorie_depense_id')
            ->selectRaw('SUM(montant) as total')
            ->groupBy('categorie_depense_id')
            ->with('categorie')
            ->get();

        $parType = Depense::join('categorie_depenses', 'depenses.categorie_depense_id', '=', 'categorie_depenses.id')
            ->select('categorie_depenses.type')
            ->selectRaw('SUM(depenses.montant) as total')
            ->groupBy('categorie_depenses.type')
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'total' => $total,
                'par_categorie' => $parCategorie,
                'par_type' => $parType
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
