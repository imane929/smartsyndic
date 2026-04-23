<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProprietaireController;
use App\Http\Controllers\Api\ImmeubleController;
use App\Http\Controllers\Api\AppartementController;
use App\Http\Controllers\Api\ChargeController;
use App\Http\Controllers\Api\PaiementController;
use App\Http\Controllers\Api\CategorieDepenseController;
use App\Http\Controllers\Api\DepenseController;
use App\Http\Controllers\Api\ReclamationController;
use App\Http\Controllers\Api\AnnonceController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\ParametreController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\BudgetController;
use App\Http\Controllers\Api\FournisseurController;
use App\Http\Controllers\Api\SuiviTravailController;
use App\Http\Controllers\Api\ExportController;

Route::prefix('auth')->group(function () {
    Route::post('login', [AuthController::class, 'login']);
    Route::post('register', [AuthController::class, 'register']);
    Route::post('request-access', [AuthController::class, 'requestAccess']);
    Route::get('activate/{token}', [AuthController::class, 'validateToken']);
    Route::post('activate/{token}', [AuthController::class, 'activate']);
    
    Route::middleware('auth:sanctum')->group(function () {
        // Profil & Auth
        Route::get('profile', [AuthController::class, 'getProfile']);
        Route::post('profile', [AuthController::class, 'updateProfile']);
        Route::post('change-password', [AuthController::class, 'changePassword']);
        Route::post('logout', [AuthController::class, 'logout']);
    });
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index']);
    Route::get('dashboard/etat-financier', [DashboardController::class, 'etatFinancier']);

    Route::get('proprietaires', [ProprietaireController::class, 'index']);
    Route::get('proprietaires/pending-requests', [ProprietaireController::class, 'pendingRequests']);
    Route::post('proprietaires/{id}/approve', [ProprietaireController::class, 'approveRequest']);
    Route::post('proprietaires/{id}/reject', [ProprietaireController::class, 'rejectRequest']);
    Route::post('proprietaires', [ProprietaireController::class, 'store']);
    Route::get('proprietaires/{id}', [ProprietaireController::class, 'show']);
    Route::put('proprietaires/{id}', [ProprietaireController::class, 'update']);
    Route::delete('proprietaires/{id}', [ProprietaireController::class, 'destroy']);

    Route::get('immeubles', [ImmeubleController::class, 'index']);
    Route::post('immeubles', [ImmeubleController::class, 'store']);
    Route::get('immeubles/{id}', [ImmeubleController::class, 'show']);
    Route::put('immeubles/{id}', [ImmeubleController::class, 'update']);
    Route::delete('immeubles/{id}', [ImmeubleController::class, 'destroy']);

    Route::get('appartements', [AppartementController::class, 'index']);
    Route::post('appartements', [AppartementController::class, 'store']);
    Route::get('appartements/{id}', [AppartementController::class, 'show']);
    Route::put('appartements/{id}', [AppartementController::class, 'update']);
    Route::delete('appartements/{id}', [AppartementController::class, 'destroy']);
    Route::post('appartements/{id}/assigner-proprietaire', [AppartementController::class, 'assignerProprietaire']);

    Route::get('charges', [ChargeController::class, 'index']);
    Route::post('charges', [ChargeController::class, 'store']);
    Route::get('charges/{id}', [ChargeController::class, 'show']);
    Route::put('charges/{id}', [ChargeController::class, 'update']);
    Route::delete('charges/{id}', [ChargeController::class, 'destroy']);
    Route::post('charges/generer', [ChargeController::class, 'generer']);
    Route::get('charges/impayes', [ChargeController::class, 'impayes']);
    Route::get('charges/mes-charges', [ChargeController::class, 'mesCharges']);

    Route::get('paiements', [PaiementController::class, 'index']);
    Route::post('paiements', [PaiementController::class, 'store']);
    Route::get('paiements/{id}', [PaiementController::class, 'show']);
    Route::put('paiements/{id}', [PaiementController::class, 'update']);
    Route::delete('paiements/{id}', [PaiementController::class, 'destroy']);
    Route::get('paiements/statistiques', [PaiementController::class, 'statistiques']);
    Route::get('paiements/mes-paiements', [PaiementController::class, 'mesPaiements']);
    Route::post('paiements/payer-multi-mois', [PaiementController::class, 'payerMultiMois']);
    Route::post('paiements/payer-proprietaire', [PaiementController::class, 'payerProprietaire']);

    Route::get('categories', [CategorieDepenseController::class, 'index']);
    Route::post('categories', [CategorieDepenseController::class, 'store']);
    Route::get('categories/{id}', [CategorieDepenseController::class, 'show']);
    Route::put('categories/{id}', [CategorieDepenseController::class, 'update']);
    Route::delete('categories/{id}', [CategorieDepenseController::class, 'destroy']);

    Route::get('depenses', [DepenseController::class, 'index']);
    Route::post('depenses', [DepenseController::class, 'store']);
    Route::get('depenses/{id}', [DepenseController::class, 'show']);
    Route::put('depenses/{id}', [DepenseController::class, 'update']);
    Route::delete('depenses/{id}', [DepenseController::class, 'destroy']);
    Route::get('depenses/statistiques', [DepenseController::class, 'statistiques']);

    Route::get('reclamations', [ReclamationController::class, 'index']);
    Route::post('reclamations', [ReclamationController::class, 'store']);
    Route::get('reclamations/{id}', [ReclamationController::class, 'show']);
    Route::put('reclamations/{id}', [ReclamationController::class, 'update']);
    Route::delete('reclamations/{id}', [ReclamationController::class, 'destroy']);
    Route::post('reclamations/{id}/commentaire', [ReclamationController::class, 'ajouterCommentaire']);
    Route::get('reclamations/statistiques', [ReclamationController::class, 'statistiques']);

Route::get('annonces', [AnnonceController::class, 'index']);
    Route::post('annonces', [AnnonceController::class, 'store']);
    Route::get('annonces/{id}', [AnnonceController::class, 'show']);
    Route::put('annonces/{id}', [AnnonceController::class, 'update']);
    Route::delete('annonces/{id}', [AnnonceController::class, 'destroy']);
    Route::post('annonces/{id}/archiver', [AnnonceController::class, 'archiver']);

    Route::get('messages/conversations', [MessageController::class, 'getConversations']);
    Route::get('messages/recipients', [MessageController::class, 'getAvailableRecipients']);
    Route::get('messages/non-lus', [MessageController::class, 'nonLus']);
    Route::get('messages', [MessageController::class, 'index']);
    Route::post('messages', [MessageController::class, 'store']);
    Route::get('messages/{id}', [MessageController::class, 'show']);
    Route::post('messages/{id}/lu', [MessageController::class, 'markAsRead']);

    Route::get('parametres', [ParametreController::class, 'index']);
    Route::get('parametres/{id}', [ParametreController::class, 'show']);
    Route::put('parametres/{id}', [ParametreController::class, 'update']);
    Route::get('parametres/cle/{cle}', [ParametreController::class, 'getByCle']);

    Route::get('budgets', [BudgetController::class, 'index']);
    Route::post('budgets', [BudgetController::class, 'store']);
    Route::put('budgets/{id}', [BudgetController::class, 'update']);
    Route::get('budgets/comparaison', [BudgetController::class, 'comparaison']);

    Route::apiResource('fournisseurs', FournisseurController::class);
    Route::apiResource('travaux', SuiviTravailController::class);

    Route::get('exports/charges', [ExportController::class, 'exportCharges']);
    Route::get('exports/depenses', [ExportController::class, 'exportDepenses']);
    Route::get('exports/recettes', [ExportController::class, 'exportRecettes']);
    Route::get('exports/etat-financier', [ExportController::class, 'exportEtatFinancier']);
    Route::get('exports/impayes', [ExportController::class, 'exportImpayes']);
});
