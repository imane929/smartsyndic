<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appartement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class AppartementController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('auth:sanctum'),
        ];
    }

    public function index(Request $request)
    {
        $query = Appartement::with(['immeuble', 'proprietaires']);

        if ($request->has('immeuble_id')) {
            $query->where('immeuble_id', $request->immeuble_id);
        }

        if ($request->has('proprietaire_id')) {
            $query->whereHas('proprietaires', function($q) use ($request) {
                $q->where('proprietaires.id', $request->proprietaire_id);
            });
        }

        $appartements = $query->get();

        return response()->json([
            'success' => true,
            'data' => $appartements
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
            'immeuble_id' => 'required|exists:immeubles,id',
            'numero' => 'required|string|max:50',
            'etage' => 'required|string|max:50',
            'surface' => 'nullable|numeric|min:0',
            'statut' => 'nullable|in:occupe,vacant',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $appartement = Appartement::create($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Appartement créé',
            'data' => $appartement
        ], 201);
    }

    public function show($id)
    {
        $appartement = Appartement::with(['immeuble', 'proprietaires', 'charges.paiement'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $appartement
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

        $appartement = Appartement::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'immeuble_id' => 'sometimes|exists:immeubles,id',
            'numero' => 'sometimes|string|max:50',
            'etage' => 'sometimes|string|max:50',
            'surface' => 'nullable|numeric|min:0',
            'statut' => 'nullable|in:occupe,vacant',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $appartement->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Appartement mis à jour',
            'data' => $appartement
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

        $appartement = Appartement::findOrFail($id);
        $appartement->delete();

        return response()->json([
            'success' => true,
            'message' => 'Appartement supprimé'
        ]);
    }

    public function assignerProprietaire(Request $request, $id)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'proprietaire_id' => 'required|exists:proprietaires,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $appartement = Appartement::findOrFail($id);
        
        if (!$appartement->proprietaires()->where('proprietaires.id', $request->proprietaire_id)->exists()) {
            $appartement->proprietaires()->attach($request->proprietaire_id, [
                'date_acquisition' => now()
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Propriétaire assigné',
            'data' => $appartement->load('proprietaires')
        ]);
    }
}
