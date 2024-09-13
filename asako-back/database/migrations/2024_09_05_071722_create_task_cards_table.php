<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateTaskCardsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('task_cards', function (Blueprint $table) {
            $table->id();
            $table->foreignId('task_column_id')->constrained('task_columns')->onDelete('NO ACTION')->onUpdate('NO ACTION');
            $table->string('name', 100); 
            $table->integer('position')->default(1); 
            $table->date('start_date')->nullable(); 
            $table->dateTime('due_datetime')->nullable(); 
            $table->integer('done')->default(0); 
            $table->mediumText('description');
            $table->dateTime('deleted_at')->nullable();

            $table->index('task_column_id', 'fk_task_cards_task_columns');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('task_cards');
    }
}
