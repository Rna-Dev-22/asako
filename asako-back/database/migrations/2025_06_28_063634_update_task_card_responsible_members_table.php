<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class UpdateTaskCardResponsibleMembersTable extends Migration
{
    public function up()
    {
        Schema::create('task_card_responsible_members', function (Blueprint $table) {
            $table->foreignId('task_card_id')->constrained('task_cards')->onDelete('NO ACTION')->onUpdate('NO ACTION');
            $table->foreignId('user_id')->constrained('users')->onDelete('NO ACTION')->onUpdate('NO ACTION');
            $table->foreignId('task_column_id')->constrained('task_columns')->onDelete('NO ACTION')->onUpdate('NO ACTION');
            $table->integer('point')->default(0);
            $table->timestamps();
            $table->dateTime('deleted_at')->nullable();
            $table->primary(['task_card_id', 'user_id', 'task_column_id'], 'pk_task_card_responsible_members');
            
            $table->index('user_id', 'fk_task_card_responsible_members_users');
        });
    }

    public function down()
    {
        Schema::dropIfExists('task_card_responsible_members');
    }
}