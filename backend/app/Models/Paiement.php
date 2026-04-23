<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Paiement extends Model
{
    use HasFactory;

    protected $fillable = [
        'charge_id',
        'montant',
        'date_paiement',
        'mode_paiement',
        'reference',
        'notes',
    ];

    protected $casts = [
        'montant' => 'decimal:2',
        'date_paiement' => 'date',
    ];

    public function charge()
    {
        return $this->belongsTo(Charge::class);
    }
}
