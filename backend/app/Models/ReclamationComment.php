<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ReclamationComment extends Model
{
    use HasFactory;

    protected $table = 'reclamation_comments';

    protected $fillable = [
        'reclamation_id',
        'user_id',
        'commentaire',
    ];

    public function reclamation()
    {
        return $this->belongsTo(Reclamation::class);
    }

    public function user()
    {
        return $this->belongsTo(Proprietaire::class, 'user_id');
    }
}
