<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddCashMovementIdToRemunerationsFixesTable extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
    {
        Schema::table('remunerations_fixes', function (Blueprint $table) {
            // ⚠️ Doit être le même type que cash_movements.id (unsignedInteger)
            $table->unsignedInteger('cash_movement_id')->nullable()->after('status');

            // Ajout de la clé étrangère vers cash_movements.id
            $table->foreign('cash_movement_id')
                ->references('id')
                ->on('cash_movements')
                ->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down()
    {
        Schema::table('remunerations_fixes', function (Blueprint $table) {
            // D'abord supprimer la contrainte
            $table->dropForeign(['cash_movement_id']);
            // Puis la colonne
            $table->dropColumn('cash_movement_id');
        });
    }
}
