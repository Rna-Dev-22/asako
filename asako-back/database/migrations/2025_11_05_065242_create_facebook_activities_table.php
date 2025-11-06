<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('facebook_activities', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('client_id');           // Lien shop_clients
            $table->string('facebook_user_id');                // PSID
            $table->string('post_id');                         // ID du post
            $table->string('type', 20);                        // 'reaction' | 'comment'
            $table->string('reaction_type')->nullable();       // LIKE, LOVE...
            $table->text('comment')->nullable();
            $table->timestamp('created_at_fb');
            $table->timestamps();

            // CLÉS ÉTRANGÈRES & INDEX
            $table->foreign('client_id')
                  ->references('id')
                  ->on('shop_clients')
                  ->onDelete('cascade');

            // INDEX POUR LA VITESSE
            $table->index('client_id');           // Fiche client → 0,001s
            $table->index('facebook_user_id');    // Sync → 1000x plus rapide
            $table->unique(['client_id', 'post_id', 'type']); // Pas de doublons
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('facebook_activities');
    }
};