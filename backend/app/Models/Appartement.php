<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Appartement extends Model
{
    use HasFactory;

    protected $fillable = [
        'immeuble_id',
        'numero',
        'etage',
        'surface',
        'statut',
    ];

    protected $casts = [
        'surface' => 'decimal:2',
    ];

    public function immeuble()
    {
        return $this->belongsTo(Immeuble::class);
    }

    public function proprietaires()
    {
        return $this->belongsToMany(Proprietaire::class, 'appartement_proprietaire')
            ->withPivot('date_acquisition')
            ->withTimestamps();
    }

    public function charges()
    {
        return $this->hasMany(Charge::class);
    }

    public function reclamations()
    {
        return $this->hasMany(Reclamation::class);
    }

    public function getMontantTotalImpayesAttribute()
    {
        return $this->charges()
            ->where('statut', 'non_paye')
            ->sum('montant');
    }
}
