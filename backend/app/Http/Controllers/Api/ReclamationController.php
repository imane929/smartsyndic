<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Reclamation;
use App\Models\ReclamationComment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class ReclamationController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('auth:sanctum'),
        ];
    }

    public function index(Request $request)
    {
        $query = Reclamation::with(['proprietaire', 'appartement', 'comments.user']);

        if ($request->user()->isProprietaire()) {
            $query->where('proprietaire_id', $request->user()->id);
        }

        if ($request->has('statut')) {
            $query->where('statut', $request->statut);
        }

        if ($request->has('priorite')) {
            $query->where('priorite', $request->priorite);
        }

        if ($request->has('categorie')) {
            $query->where('categorie', $request->categorie);
        }

        if ($request->has('proprietaire_id') && $request->user()->isAdmin()) {
            $query->where('proprietaire_id', $request->proprietaire_id);
        }

        $reclamations = $query->orderBy('created_at', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $reclamations
        ]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'sujet' => 'required|string|max:255',
            'description' => 'required|string',
            'priorite' => 'nullable|in:basse,moyenne,haute,urgente',
            'categorie' => 'nullable|in:technique,plomberie,nuisance',
            'appartement_id' => 'nullable|exists:appartements,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $reclamation = Reclamation::create([
            'proprietaire_id' => $request->user()->id,
            'sujet' => $request->sujet,
            'description' => $request->description,
            'priorite' => $request->priorite ?? 'moyenne',
            'categorie' => $request->categorie ?? 'technique',
            'appartement_id' => $request->appartement_id,
            'statut' => 'ouvert',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Réclamation créée',
            'data' => $reclamation->load(['proprietaire', 'appartement'])
        ], 201);
    }

    public function show($id)
    {
        $reclamation = Reclamation::with(['proprietaire', 'appartement', 'comments.user'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $reclamation
        ]);
    }

    public function update(Request $request, $id)
    {
        $reclamation = Reclamation::findOrFail($id);

        if (!$request->user()->isAdmin() && $request->user()->id !== $reclamation->proprietaire_id) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $rules = [
            'statut' => 'sometimes|in:ouvert,en_cours,resolu,ferme',
        ];

        if ($request->user()->isAdmin()) {
            $rules['sujet'] = 'sometimes|string|max:255';
            $rules['priorite'] = 'sometimes|in:basse,moyenne,haute,urgente';
            $rules['categorie'] = 'sometimes|in:technique,plomberie,nuisance';
        }

        $validator = Validator::make($request->all(), $rules);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $reclamation->update($request->only(['sujet', 'priorite', 'categorie', 'statut']));

        return response()->json([
            'success' => true,
            'message' => 'Réclamation mise à jour',
            'data' => $reclamation->load(['proprietaire', 'appartement'])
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

        $reclamation = Reclamation::findOrFail($id);
        $reclamation->delete();

        return response()->json([
            'success' => true,
            'message' => 'Réclamation supprimée'
        ]);
    }

    public function ajouterCommentaire(Request $request, $id)
    {
        $reclamation = Reclamation::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'commentaire' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $commentaire = ReclamationComment::create([
            'reclamation_id' => $id,
            'user_id' => $request->user()->id,
            'commentaire' => $request->commentaire,
        ]);

        if ($reclamation->statut === 'ouvert') {
            $reclamation->update(['statut' => 'en_cours']);
        }

        return response()->json([
            'success' => true,
            'message' => 'Commentaire ajouté',
            'data' => $commentaire->load('user')
        ], 201);
    }

    public function statistiques(Request $request)
    {
        $query = Reclamation::query();

        $parStatut = Reclamation::select('statut')
            ->selectRaw('COUNT(*) as total')
            ->groupBy('statut')
            ->get();

        $parPriorite = Reclamation::select('priorite')
            ->selectRaw('COUNT(*) as total')
            ->groupBy('priorite')
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'par_statut' => $parStatut,
                'par_priorite' => $parPriorite,
                'total' => Reclamation::count()
            ]
        ]);
    }
}
