<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateTaskCardCommentsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('task_card_comments', function (Blueprint $table) {
            $table->id(); 
            $table->foreignId('user_id')->constrained('users')->onDelete('NO ACTION')->onUpdate('NO ACTION');
            $table->text('comment'); 
            $table->foreignId('task_card_id')->constrained('task_cards')->onDelete('NO ACTION')->onUpdate('NO ACTION');
            $table->dateTime('send_at')->nullable();
            $table->dateTime('deleted_at')->nullable();

            $table->index('user_id', 'fk_task_comments_users');
            $table->index('task_card_id', 'fk_task_comments_task_cards');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('task_card_comments');
    }
}
