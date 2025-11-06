<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateFacebookMessagesTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('facebook_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('facebook_user_id')->constrained('facebook_users')->onDelete('cascade');
            $table->foreignId('facebook_page_id')->constrained('facebook_pages')->onDelete('cascade');
            $table->string('conversation_id')->nullable();
            $table->text('message')->nullable();
            $table->enum('sender_type', ['user', 'page']);
            $table->string('status')->default('received'); // sent ou received
            $table->timestamp('created_time')->nullable(); // date du message reçu/envoyé
            $table->timestamps();

            $table->index(['facebook_user_id', 'facebook_page_id', 'conversation_id'], 'fb_msg_idx');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('facebook_messages');
    }
}
