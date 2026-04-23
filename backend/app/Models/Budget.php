<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Budget extends Model
{
    protected $fillable = [
        'categorie',
        'annee',
        'montant',
    ];

    protected $casts = [
        'montant' => 'decimal:2',
        'annee' => 'integer',
    ];
}