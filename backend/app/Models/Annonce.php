<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Annonce extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'titre',
        'contenu',
        'categorie',
        'archive',
    ];

    protected $casts = [
        'archive' => 'boolean',
    ];

    public function user()
    {
        return $this->belongsTo(Proprietaire::class, 'user_id');
    }

    public function scopeNonArchive($query)
    {
        return $query->where('archive', false);
    }

    public function scopeParCategorie($query, $categorie)
    {
        return $query->where('categorie', $categorie);
    }
}
