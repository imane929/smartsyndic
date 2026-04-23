<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('budgets', function (Blueprint $table) {
            $table->id();
            $table->string('categorie', 100);
            $table->integer('annee');
            $table->decimal('montant', 12, 2);
            $table->timestamps();
            
            $table->unique(['categorie', 'annee']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('budgets');
    }
};