<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Charge extends Model
{
    use HasFactory;

    protected $fillable = [
        'appartement_id',
        'montant',
        'montant_paye',
        'montant_restant',
        'mois',
        'annee',
        'statut',
        'date_echeance',
    ];

    protected $casts = [
        'montant' => 'decimal:2',
        'montant_paye' => 'decimal:2',
        'montant_restant' => 'decimal:2',
        'date_echeance' => 'date',
    ];

    public function appartement()
    {
        return $this->belongsTo(Appartement::class);
    }

    public function paiements()
    {
        return $this->hasMany(Paiement::class);
    }

    public function scopeNonPaye($query)
    {
        return $query->whereIn('statut', ['non_paye', 'partiel']);
    }

    public function scopePartiel($query)
    {
        return $query->where('statut', 'partiel');
    }

    public function scopePaye($query)
    {
        return $query->where('statut', 'paye');
    }

    public function scopeParMoisAnnee($query, $mois, $annee)
    {
        return $query->where('mois', $mois)->where('annee', $annee);
    }
}
