<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateFacebookUsersTable extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('facebook_users', function (Blueprint $table) {
            $table->id(); // BIGINT PK auto-increment
            $table->string('facebook_id')->unique(); // PSID de l'utilisateur
            $table->string('profile_pic')->nullable(); // photo de profil
            $table->string('nom')->nullable();
            $table->string('prenom')->nullable();
            $table->string('email')->nullable();
            $table->string('telephone')->nullable();
            $table->string('adresse')->nullable();
            $table->timestamp('last_message_at')->nullable();

            // 🔗 Liaison facultative vers la table shop_clients
            $table->unsignedBigInteger('client_id')->nullable();
            $table->foreign('client_id')
                  ->references('id')
                  ->on('shop_clients')
                  ->onDelete('set null');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('facebook_users');
    }
}
