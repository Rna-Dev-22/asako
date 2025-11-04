<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddProjectIdToTaskCardOrdersTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::table('task_card_orders', function (Blueprint $table) {
            // Ajout de la colonne nullable
            $table->unsignedBigInteger('project_id')->nullable()->after('task_column_id');

            // Ajout de la clé étrangère
            $table->foreign('project_id')
                ->references('id')
                ->on('projects')
                ->onDelete('set null')     // si un projet est supprimé, on met project_id à NULL
                ->onUpdate('cascade');     // si l'id du projet change, on met à jour automatiquement
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down(): void
    {
        Schema::table('task_card_orders', function (Blueprint $table) {
            $table->dropForeign(['project_id']);
            $table->dropColumn('project_id');
        });
    }
}
