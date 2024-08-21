<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateCashRegistersTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('cash_registers', function (Blueprint $table) {
            $table->increments('id');
            $table->string('name', 100); 
            $table->unsignedBigInteger('project_id');
            $table->unsignedBigInteger('created_by');
            
            $table->unique(['name', 'project_id']); 


            $table->foreign('created_by')->references('id')->on('users') 
                    ->onDelete('no action') 
                    ->onUpdate('no action');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('cash_registers');
    }
}
