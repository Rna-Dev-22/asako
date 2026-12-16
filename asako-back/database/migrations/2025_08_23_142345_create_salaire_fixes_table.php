<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::dropIfExists('salaire_fixes');
        Schema::create('salaire_fixes', function (Blueprint $table) {
            $table->bigIncrements('id');

            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('project_id');

            // Salaire de base
            $table->decimal('salaire', 12, 2)->default(0);

            $table->timestamps();

            // Clés étrangères
            $table->foreign('user_id')
                ->references('id')->on('users')
                ->cascadeOnDelete();

            $table->foreign('project_id')
                ->references('id')->on('projects')
                ->cascadeOnDelete();

            // Index pour optimiser les recherches
            $table->index(['project_id', 'user_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('salaire_fixes');
    }
};
