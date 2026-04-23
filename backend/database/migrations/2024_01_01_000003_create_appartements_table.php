<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('appartements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('immeuble_id')->constrained()->onDelete('cascade');
            $table->string('numero');
            $table->string('etage');
            $table->decimal('surface', 10, 2)->nullable();
            $table->enum('statut', ['occupe', 'vacant'])->default('occupe');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('appartements');
    }
};
