<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Reclamation extends Model
{
    use HasFactory;

    protected $fillable = [
        'proprietaire_id',
        'sujet',
        'description',
        'statut',
        'priorite',
        'categorie',
        'appartement_id',
    ];

    public function proprietaire()
    {
        return $this->belongsTo(Proprietaire::class);
    }

    public function appartement()
    {
        return $this->belongsTo(Appartement::class);
    }

    public function comments()
    {
        return $this->hasMany(ReclamationComment::class);
    }

    public function scopeOuvert($query)
    {
        return $query->where('statut', 'ouvert');
    }

    public function scopeEnCours($query)
    {
        return $query->where('statut', 'en_cours');
    }

    public function scopeResolu($query)
    {
        return $query->where('statut', 'resolu');
    }
}
