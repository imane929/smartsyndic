<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('charges', function (Blueprint $table) {
            $table->decimal('montant_paye', 10, 2)->default(0)->after('montant');
            $table->decimal('montant_restant', 10, 2)->default(0)->after('montant_paye');
            $table->string('statut')->default('non_paye')->change();
        });

        // Initialiser montant_restant avec montant pour les enregistrements existants
        \Illuminate\Support\Facades\DB::table('charges')->update([
            'montant_restant' => \Illuminate\Support\Facades\DB::raw('montant'),
        ]);

        // Mettre à jour les charges déjà payées
        \Illuminate\Support\Facades\DB::table('charges')->where('statut', 'paye')->update([
            'montant_paye' => \Illuminate\Support\Facades\DB::raw('montant'),
            'montant_restant' => 0,
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('charges', function (Blueprint $table) {
            $table->dropColumn(['montant_paye', 'montant_restant']);
            // Revert statut to enum if needed, but keeping it as string is usually fine
        });
    }
};
