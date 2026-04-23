<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Message;
use App\Models\Proprietaire;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class MessageController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('auth:sanctum'),
        ];
    }

    public function index(Request $request)
    {
        $user = $request->user();
        
        $query = Message::with(['expediteur', 'destinataire'])
            ->where(function($q) use ($user) {
                $q->where('expediteur_id', $user->id)
                  ->orWhere('destinataire_id', $user->id);
            });

        if ($request->has('with_user_id')) {
            $withUserId = $request->with_user_id;
            $query->where(function($q) use ($user, $withUserId) {
                $q->where(function($sq) use ($user, $withUserId) {
                    $sq->where('expediteur_id', $user->id)
                       ->where('destinataire_id', $withUserId);
                })->orWhere(function($sq) use ($user, $withUserId) {
                    $sq->where('expediteur_id', $withUserId)
                       ->where('destinataire_id', $user->id);
                });
            });
            
            // Mark as read when fetching conversation
            Message::where('expediteur_id', $withUserId)
                ->where('destinataire_id', $user->id)
                ->where('lu', false)
                ->update(['lu' => true]);
        }

        if ($request->has('type')) {
            if ($request->type === 'envoyes') {
                $query->where('expediteur_id', $user->id);
            } elseif ($request->type === 'recus') {
                $query->where('destinataire_id', $user->id);
            }
        }

        $messages = $query->orderBy('created_at', 'asc')->get();

        return response()->json([
            'success' => true,
            'data' => $messages
        ]);
    }

    public function getConversations(Request $request)
    {
        $user = $request->user();
        
        $sentToIds = Message::where('expediteur_id', $user->id)->pluck('destinataire_id');
        $receivedFromIds = Message::where('destinataire_id', $user->id)->pluck('expediteur_id');
        
        $userIds = $sentToIds->merge($receivedFromIds)->unique()->filter(fn($id) => $id !== $user->id);
        
        $conversations = Proprietaire::whereIn('id', $userIds)->get()->map(function($otherUser) use ($user) {
            $lastMessage = Message::where(function($q) use ($user, $otherUser) {
                    $q->where('expediteur_id', $user->id)->where('destinataire_id', $otherUser->id);
                })->orWhere(function($q) use ($user, $otherUser) {
                    $q->where('expediteur_id', $otherUser->id)->where('destinataire_id', $user->id);
                })
                ->orderBy('created_at', 'desc')
                ->first();
            
            $unreadCount = Message::where('expediteur_id', $otherUser->id)
                ->where('destinataire_id', $user->id)
                ->where('lu', false)
                ->count();
                
            return [
                'user' => $otherUser,
                'last_message' => $lastMessage,
                'unread_count' => $unreadCount
            ];
        })->sortByDesc(function($conv) {
            return $conv['last_message']?->created_at;
        })->values();

        return response()->json([
            'success' => true,
            'data' => $conversations
        ]);
    }

    public function getAvailableRecipients(Request $request)
    {
        $user = $request->user();
        $query = Proprietaire::where('id', '!=', $user->id);

        if ($user->isAdmin()) {
            $query->whereIn('role', ['tresorier', 'proprietaire']);
        } elseif ($user->isTresorier()) {
            $query->whereIn('role', ['admin', 'proprietaire']);
        } elseif ($user->isProprietaire()) {
            $query->whereIn('role', ['admin', 'tresorier']);
        }

        $recipients = $query->orderBy('nom')->get();

        return response()->json([
            'success' => true,
            'data' => $recipients
        ]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'destinataire_id' => 'required|exists:proprietaires,id',
            'sujet' => 'nullable|string|max:255',
            'contenu' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $sender = $request->user();
        $receiver = Proprietaire::findOrFail($request->destinataire_id);

        // Messaging Rules:
        // Owner <-> Treasurer
        // Owner <-> Admin
        // Admin <-> Treasurer
        // (Owners cannot message other Owners)
        
        $canMessage = false;
        if ($sender->isAdmin()) {
            $canMessage = $receiver->isTresorier() || $receiver->isProprietaire();
        } elseif ($sender->isTresorier()) {
            $canMessage = $receiver->isAdmin() || $receiver->isProprietaire();
        } elseif ($sender->isProprietaire()) {
            $canMessage = $receiver->isAdmin() || $receiver->isTresorier();
        }

        if (!$canMessage) {
            return response()->json([
                'success' => false,
                'message' => 'Vous n\'êtes pas autorisé à envoyer un message à cet utilisateur.'
            ], 403);
        }

        $message = Message::create([
            'expediteur_id' => $sender->id,
            'destinataire_id' => $receiver->id,
            'sujet' => $request->sujet,
            'contenu' => $request->contenu,
            'lu' => false,
        ]);

        // On peut notifier le destinataire ici si nécessaire

        return response()->json([
            'success' => true,
            'message' => 'Message envoyé',
            'data' => $message->load(['expediteur', 'destinataire'])
        ], 201);
    }

    public function show(Request $request, $id)
    {
        $message = Message::with(['expediteur', 'destinataire'])->findOrFail($id);

        if ($request->user()->id !== $message->destinataire_id && 
            $request->user()->id !== $message->expediteur_id && 
            !$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        if (!$message->lu && $message->destinataire_id === $request->user()->id) {
            $message->update(['lu' => true]);
        }

        return response()->json([
            'success' => true,
            'data' => $message
        ]);
    }

    public function markAsRead(Request $request, $id)
    {
        $message = Message::findOrFail($id);

        if ($message->destinataire_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $message->update(['lu' => true]);

        return response()->json([
            'success' => true,
            'message' => 'Message marqué comme lu'
        ]);
    }

    public function destroy(Request $request, $id)
    {
        $message = Message::findOrFail($id);

        if ($request->user()->id !== $message->expediteur_id && 
            $request->user()->id !== $message->destinataire_id && 
            !$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        $message->delete();

        return response()->json([
            'success' => true,
            'message' => 'Message supprimé'
        ]);
    }

    public function nonLus(Request $request)
    {
        $count = Message::where('destinataire_id', $request->user()->id)
            ->where('lu', false)
            ->count();

        return response()->json([
            'success' => true,
            'data' => ['count' => $count]
        ]);
    }
}
