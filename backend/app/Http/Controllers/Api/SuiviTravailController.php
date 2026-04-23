<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SuiviTravail;
use Illuminate\Http\Request;

class SuiviTravailController extends Controller
{
    public function index()
    {
        return response()->json(SuiviTravail::all());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'tache' => 'required|string|max:255',
            'statut' => 'required|string|in:en_attente,en_cours,termine,annule',
            'cout' => 'nullable|numeric|min:0',
            'responsable' => 'nullable|string|max:255',
            'date_debut' => 'nullable|date',
            'date_fin' => 'nullable|date',
            'description' => 'nullable|string',
        ]);

        $travail = SuiviTravail::create($validated);
        return response()->json($travail, 201);
    }

    public function show($id)
    {
        $travail = SuiviTravail::findOrFail($id);
        return response()->json($travail);
    }

    public function update(Request $request, $id)
    {
        $travail = SuiviTravail::findOrFail($id);
        
        $validated = $request->validate([
            'tache' => 'required|string|max:255',
            'statut' => 'required|string|in:en_attente,en_cours,termine,annule',
            'cout' => 'nullable|numeric|min:0',
            'responsable' => 'nullable|string|max:255',
            'date_debut' => 'nullable|date',
            'date_fin' => 'nullable|date',
            'description' => 'nullable|string',
        ]);

        $travail->update($validated);
        return response()->json($travail);
    }

    public function destroy($id)
    {
        $travail = SuiviTravail::findOrFail($id);
        $travail->delete();
        return response()->json(null, 204);
    }
}
