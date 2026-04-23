<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class Proprietaire extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $table = 'proprietaires';

    protected $fillable = [
        'nom',
        'email',
        'photo',
        'password',
        'telephone',
        'adresse',
        'role',
        'status',
        'approved_at',
        'approved_by',
        'activation_token',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function appartements()
    {
        return $this->belongsToMany(Appartement::class, 'appartement_proprietaire')
            ->withPivot('date_acquisition')
            ->withTimestamps();
    }

    public function reclamations()
    {
        return $this->hasMany(Reclamation::class);
    }

    public function messagesEnvoyes()
    {
        return $this->hasMany(Message::class, 'expediteur_id');
    }

    public function messagesRecus()
    {
        return $this->hasMany(Message::class, 'destinataire_id');
    }

    public function annonces()
    {
        return $this->hasMany(Annonce::class, 'user_id');
    }

    public function depenses()
    {
        return $this->hasMany(Depense::class, 'user_id');
    }

    public function isAdmin()
    {
        return $this->role === 'admin';
    }

    public function isTresorier()
    {
        return $this->role === 'tresorier';
    }

    public function isProprietaire()
    {
        return $this->role === 'proprietaire';
    }
}
