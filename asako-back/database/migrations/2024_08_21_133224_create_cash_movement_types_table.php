<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateCashMovementTypesTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('cash_movement_types', function (Blueprint $table) {
            $table->increments('id');
            $table->string('name', 100);
            $table->integer('movement');
            $table->foreignId('project_id')->constrained('projects')->onDelete('no action')->onUpdate('no action');

            $table->index('project_id', 'fk_cash_movement_types_projects');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('cash_movement_types');
    }
}
