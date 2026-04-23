<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Message extends Model
{
    use HasFactory;

    protected $fillable = [
        'expediteur_id',
        'destinataire_id',
        'sujet',
        'contenu',
        'lu',
    ];

    protected $casts = [
        'lu' => 'boolean',
    ];

    public function expediteur()
    {
        return $this->belongsTo(Proprietaire::class, 'expediteur_id');
    }

    public function destinataire()
    {
        return $this->belongsTo(Proprietaire::class, 'destinataire_id');
    }

    public function scopeNonLu($query)
    {
        return $query->where('lu', false);
    }
}
