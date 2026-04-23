<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Fournisseur extends Model
{
    use HasFactory;

    protected $fillable = [
        'nom',
        'service',
        'telephone',
        'email',
        'adresse',
        'notes',
    ];

    public function depenses()
    {
        return $this->hasMany(Depense::class);
    }
}
