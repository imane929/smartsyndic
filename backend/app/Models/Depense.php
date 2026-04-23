<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Depense extends Model
{
    use HasFactory;

    protected $fillable = [
        'categorie_depense_id',
        'user_id',
        'immeuble_id',
        'description',
        'montant',
        'date_depense',
        'mois',
        'annee',
        'justificatif',
    ];

    protected $casts = [
        'montant' => 'decimal:2',
        'date_depense' => 'date',
    ];

    public function categorie()
    {
        return $this->belongsTo(CategorieDepense::class, 'categorie_depense_id');
    }

    public function user()
    {
        return $this->belongsTo(Proprietaire::class, 'user_id');
    }

    public function immeuble()
    {
        return $this->belongsTo(Immeuble::class);
    }
}
