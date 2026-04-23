<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Proprietaire;
use App\Models\Message;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Support\Facades\Mail;

class ProprietaireController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('auth:sanctum'),
        ];
    }

    public function index(Request $request)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $users = Proprietaire::all();

        return response()->json([
            'success' => true,
            'data' => $users
        ]);
    }

    public function pendingRequests(Request $request)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $requests = Proprietaire::where('status', 'pending')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $requests
        ]);
    }

    public function approveRequest(Request $request, $id)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'password' => 'required|string|min:6',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Le mot de passe est requis (minimum 6 caractères)'
            ], 422);
        }

        $user = Proprietaire::findOrFail($id);

        if ($user->status !== 'pending') {
            return response()->json([
                'success' => false,
                'message' => 'Cette demande a déjà été traitée'
            ], 400);
        }

        $user->update([
            'status' => 'approved',
            'password' => $request->password,
            'approved_at' => now(),
            'approved_by' => $request->user()->id,
        ]);

        Mail::to($user->email)->send(new \App\Mail\AccountCredentials($user, $request->password));

        Message::create([
            'expediteur_id' => $request->user()->id,
            'destinataire_id' => $user->id,
            'sujet' => 'Votre compte a été activé - Vos identifiants',
            'contenu' => "Bonjour {$user->nom},\n\nVotre demande d'accès a été approuvée !\n\nVos identifiants de connexion:\n\nEmail: {$user->email}\nMot de passe: {$request->password}\n\nVous pouvez maintenant vous connecter.\n\nUn email contenant vos identifiants vous a également été envoyé.\n\nCordialement,\nL'équipe SmartSyndic",
            'lu' => false,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Compte créé avec succès! L\'utilisateur peut maintenant se connecter.'
        ]);
    }

    public function rejectRequest(Request $request, $id)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $user = Proprietaire::findOrFail($id);

        if ($user->status !== 'pending') {
            return response()->json([
                'success' => false,
                'message' => 'Cette demande a déjà été traitée'
            ], 400);
        }

        $user->update([
            'status' => 'rejected',
        ]);

        Mail::to($user->email)->send(new \App\Mail\AccessRejected($user));

        Message::create([
            'expediteur_id' => $request->user()->id,
            'destinataire_id' => $user->id,
            'sujet' => 'Votre demande d\'accès a été refusée',
            'contenu' => "Bonjour {$user->nom},\n\nNous regrettons de vous informer que votre demande d'accès à SmartSyndic a été refusée.\n\nSi vous pensez qu'il s'agit d'une erreur, veuillez contacter l'administrateur.\n\nCordialement,\nL'équipe SmartSyndic",
            'lu' => false,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Demande refusée.'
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
            'email' => 'required|email|unique:proprietaires,email',
            'password' => 'required|string|min:6',
            'telephone' => 'nullable|string|max:20',
            'adresse' => 'nullable|string|max:500',
            'role' => 'required|in:admin,tresorier,proprietaire',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = Proprietaire::create([
            'nom' => $request->nom,
            'email' => $request->email,
            'password' => $request->password,
            'telephone' => $request->telephone,
            'adresse' => $request->adresse,
            'role' => $request->role,
            'status' => 'approved',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Utilisateur créé',
            'data' => $user
        ], 201);
    }

    public function show(Request $request, $id)
    {
        $user = Proprietaire::with('appartements')->findOrFail($id);
        
        if (!$request->user()->isAdmin() && $request->user()->id !== $id) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        return response()->json([
            'success' => true,
            'data' => $user
        ]);
    }

    public function update(Request $request, $id)
    {
        $user = Proprietaire::findOrFail($id);

        if (!$request->user()->isAdmin() && $request->user()->id !== $id) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $rules = [
            'nom' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:proprietaires,email,' . $id,
            'telephone' => 'nullable|string|max:20',
            'adresse' => 'nullable|string|max:500',
        ];

        if ($request->user()->isAdmin()) {
            $rules['role'] = 'sometimes|in:admin,tresorier,proprietaire';
            if ($request->has('password')) {
                $rules['password'] = 'string|min:6';
            }
        }

        $validator = Validator::make($request->all(), $rules);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        if ($request->has('nom')) $user->nom = $request->nom;
        if ($request->has('email')) $user->email = $request->email;
        if ($request->has('password')) $user->password = $request->password;
        if ($request->has('telephone')) $user->telephone = $request->telephone;
        if ($request->has('adresse')) $user->adresse = $request->adresse;
        if ($request->user()->isAdmin() && $request->has('role')) $user->role = $request->role;
        
        $user->save();

        return response()->json([
            'success' => true,
            'message' => 'Utilisateur mis à jour',
            'data' => $user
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

        $user = Proprietaire::findOrFail($id);

        if ($user->isAdmin() && Proprietaire::where('role', 'admin')->count() <= 1) {
            return response()->json([
                'success' => false,
                'message' => 'Impossible de supprimer le dernier administrateur'
            ], 400);
        }

        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'Utilisateur supprimé'
        ]);
    }
}
