<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateCashMovementsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('cash_movements', function (Blueprint $table) {
            $table->increments('id'); 
            $table->unsignedBigInteger('member_id');
            $table->unsignedInteger('cash_register_id');
            $table->unsignedInteger('cash_movement_type_id');
            $table->text('product'); 
            $table->unsignedBigInteger('supplier_id');
            $table->double('quantity');
            $table->double('unit_price');
            $table->double('total_inflow');
            $table->double('total_outflow');
            $table->unsignedBigInteger('project_id');
            $table->timestamp('deleted_at')->nullable(); 
            $table->date('movement_date'); 

            $table->index('cash_register_id'); 
            $table->index('cash_movement_type_id'); 
            $table->index('project_id');
            $table->index('supplier_id');
            $table->index('member_id');

            $table->foreign('cash_register_id')->references('id')->on('cash_registers') 
                  ->onDelete('no action')
                  ->onUpdate('no action');
            
            $table->foreign('cash_movement_type_id')->references('id')->on('cash_movement_types') 
                  ->onDelete('no action')
                  ->onUpdate('no action');
            
            $table->foreign('project_id')->references('id')->on('projects') 
                  ->onDelete('no action')
                  ->onUpdate('no action');
            
            $table->foreign('supplier_id')->references('id')->on('suppliers') 
                  ->onDelete('no action')
                  ->onUpdate('no action');
            
            $table->foreign('member_id')->references('id')->on('users')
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
        Schema::dropIfExists('cash_movements');
    }
}
