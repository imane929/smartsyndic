<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Immeuble;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class ImmeubleController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('auth:sanctum'),
        ];
    }

    public function index()
    {
        $immeubles = Immeuble::with('appartements')->get();

        return response()->json([
            'success' => true,
            'data' => $immeubles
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
            'nom' => 'required|string|max:255',
            'adresse' => 'nullable|string|max:500',
            'nombre_etages' => 'nullable|integer|min:1',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $immeuble = Immeuble::create($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Immeuble créé',
            'data' => $immeuble
        ], 201);
    }

    public function show($id)
    {
        $immeuble = Immeuble::with('appartements.proprietaires')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $immeuble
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

        $immeuble = Immeuble::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'nom' => 'sometimes|string|max:255',
            'adresse' => 'nullable|string|max:500',
            'nombre_etages' => 'nullable|integer|min:1',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $immeuble->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Immeuble mis à jour',
            'data' => $immeuble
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

        $immeuble = Immeuble::findOrFail($id);
        $immeuble->delete();

        return response()->json([
            'success' => true,
            'message' => 'Immeuble supprimé'
        ]);
    }
}
