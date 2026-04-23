<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SuiviTravail extends Model
{
    use HasFactory;

    protected $fillable = [
        'tache',
        'statut',
        'cout',
        'responsable',
        'date_debut',
        'date_fin',
        'description',
    ];

    protected $casts = [
        'cout' => 'decimal:2',
        'date_debut' => 'date',
        'date_fin' => 'date',
    ];
}
