<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Budget;
use App\Models\Depense;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class BudgetController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('auth:sanctum'),
        ];
    }

    public function index(Request $request)
    {
        $annee = $request->get('annee', date('Y'));
        
        $budgets = Budget::where('annee', $annee)->get();
        
        return response()->json([
            'success' => true,
            'data' => $budgets
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'categorie' => 'required|string|max:255',
            'annee' => 'required|integer|min:2020',
            'montant' => 'required|numeric|min:0',
        ]);

        $budget = Budget::updateOrCreate(
            [
                'categorie' => $validated['categorie'],
                'annee' => $validated['annee'],
            ],
            ['montant' => $validated['montant']]
        );

        return response()->json([
            'success' => true,
            'message' => 'Budget configuré avec succès',
            'data' => $budget
        ]);
    }

    public function update(Request $request, $id)
    {
        $budget = Budget::findOrFail($id);
        
        $validated = $request->validate([
            'montant' => 'required|numeric|min:0',
        ]);

        $budget->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Budget mis à jour',
            'data' => $budget
        ]);
    }

    public function comparaison(Request $request)
    {
        $annee = $request->get('annee', date('Y'));
        
        $categories = ['personnel', 'entretien', 'services', 'administratif', 'exceptionnel'];
        
        $result = [];
        
        foreach ($categories as $categorie) {
            $budget = Budget::where('categorie', $categorie)
                ->where('annee', $annee)
                ->first();
            
            $reel = Depense::where('categorie', $categorie)
                ->where('annee', $annee)
                ->sum('montant');
            
            $result[] = [
                'categorie' => $categorie,
                'budget' => $budget ? $budget->montant : 0,
                'reel' => $reel,
                'ecart' => ($budget ? $budget->montant : 0) - $reel
            ];
        }
        
        return response()->json([
            'success' => true,
            'data' => $result
        ]);
    }
}