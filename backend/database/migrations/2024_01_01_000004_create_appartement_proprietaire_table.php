<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('appartement_proprietaire', function (Blueprint $table) {
            $table->id();
            $table->foreignId('appartement_id')->constrained()->onDelete('cascade');
            $table->foreignId('proprietaire_id')->constrained()->onDelete('cascade');
            $table->date('date_acquisition')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('appartement_proprietaire');
    }
};
