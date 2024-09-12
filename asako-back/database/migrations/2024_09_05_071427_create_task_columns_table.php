<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateTaskColumnsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('task_columns', function (Blueprint $table) {
            $table->id()->unsigned();
            $table->foreignId('project_id')->constrained('projects')->onDelete('NO ACTION')->onUpdate('NO ACTION');
            $table->string('title', 100); 
            $table->integer('position');
            $table->dateTime('deleted_at')->nullable();
            $table->index('project_id', 'fk_task_columns_projects');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('task_columns');
    }
}
