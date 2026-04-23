<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Annonce;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class AnnonceController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('auth:sanctum'),
        ];
    }

    public function index(Request $request)
    {
        $query = Annonce::with('user');

        if ($request->has('archive')) {
            $query->where('archive', $request->archive === 'true');
        } elseif (!$request->has('include_archived')) {
            $query->where('archive', false);
        }

        if ($request->has('categorie')) {
            $query->where('categorie', $request->categorie);
        }

        $annonces = $query->orderBy('created_at', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $annonces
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
            'titre' => 'required|string|max:255',
            'contenu' => 'required|string',
            'categorie' => 'required|in:information,urgent,social,financier',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $annonce = Annonce::create([
            'user_id' => $request->user()->id,
            'titre' => $request->titre,
            'contenu' => $request->contenu,
            'categorie' => $request->categorie,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Annonce publiée',
            'data' => $annonce->load('user')
        ], 201);
    }

    public function show($id)
    {
        $annonce = Annonce::with('user')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $annonce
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

        $annonce = Annonce::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'titre' => 'sometimes|string|max:255',
            'contenu' => 'sometimes|string',
            'categorie' => 'sometimes|in:information,urgent,social,financier',
            'archive' => 'sometimes|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $annonce->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Annonce mise à jour',
            'data' => $annonce->load('user')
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

        $annonce = Annonce::findOrFail($id);
        $annonce->delete();

        return response()->json([
            'success' => true,
            'message' => 'Annonce supprimée'
        ]);
    }

    public function archiver(Request $request, $id)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $annonce = Annonce::findOrFail($id);
        $annonce->update(['archive' => true]);

        return response()->json([
            'success' => true,
            'message' => 'Annonce archivée'
        ]);
    }
}
