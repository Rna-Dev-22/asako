<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('salaire_fixes', function (Blueprint $table) {
            $table->bigIncrements('id');

            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('project_id');

            // Salaire mensuel de base (référence)
            $table->decimal('salaire', 12, 2)->default(0);

            $table->timestamps();

            // Un salaire de base par (user, project)
            $table->unique(['user_id', 'project_id']);

            // FK (adapte les noms de tables si besoin)
            $table->foreign('user_id')
                  ->references('id')->on('users')
                  ->cascadeOnDelete();

            $table->foreign('project_id')
                  ->references('id')->on('projects')
                  ->cascadeOnDelete();

            // Index utile pour les recherches
            $table->index(['project_id', 'user_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('salaire_fixes');
    }
};
