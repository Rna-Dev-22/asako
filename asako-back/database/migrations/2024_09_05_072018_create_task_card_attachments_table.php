<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateTaskCardAttachmentsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('task_card_attachments', function (Blueprint $table) {
            $table->id()->unsigned(); 
            $table->foreignId('task_card_id')->constrained('task_cards')->onDelete('NO ACTION')->onUpdate('NO ACTION');
            $table->foreignId('user_id')->constrained('users')->onDelete('NO ACTION')->onUpdate('NO ACTION');
            $table->string('attachment', 255);
            $table->string('filename', 255);
            $table->dateTime('send_at')->nullable();
            $table->dateTime('deleted_at')->nullable(); 

            $table->index('task_card_id', 'fk_task_card_attachments_task_cards');
            $table->index('user_id', 'fk_task_card_attachments_users');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('task_card_attachments');
    }
}
