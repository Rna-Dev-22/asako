<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateTaskCardMembersTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('task_card_members', function (Blueprint $table) {
            $table->foreignId('task_card_id')->constrained('task_cards')->onDelete('NO ACTION')->onUpdate('NO ACTION');
            $table->foreignId('user_id')->constrained('users')->onDelete('NO ACTION')->onUpdate('NO ACTION');
            $table->softDeletes();
            $table->timestamps();

            $table->primary(['task_card_id', 'user_id'], 'pk_task_card_members');

            $table->index('user_id', 'fk_task_card_members_users');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('task_card_members');
    }
}
