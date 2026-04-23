<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Parametre;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class ParametreController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('auth:sanctum'),
        ];
    }

    public function index()
    {
        $parametres = Parametre::all();

        return response()->json([
            'success' => true,
            'data' => $parametres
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
            'cle' => 'required|string|unique:parametres,cle',
            'valeur' => 'required|string',
            'description' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $parametre = Parametre::create($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Paramètre créé',
            'data' => $parametre
        ], 201);
    }

    public function update(Request $request, $id)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $parametre = Parametre::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'valeur' => 'required|string',
            'description' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $parametre->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Paramètre mis à jour',
            'data' => $parametre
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

        $parametre = Parametre::findOrFail($id);
        $parametre->delete();

        return response()->json([
            'success' => true,
            'message' => 'Paramètre supprimé'
        ]);
    }

    public function getByCle($cle)
    {
        $parametre = Parametre::where('cle', $cle)->first();

        return response()->json([
            'success' => true,
            'data' => $parametre
        ]);
    }
}
