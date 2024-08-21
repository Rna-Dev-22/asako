<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateSupplierProductsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('supplier_products', function (Blueprint $table) {
            $table->unsignedBigInteger('supplier_id'); 
            $table->unsignedBigInteger('product_id'); 
            $table->text('description')->nullable(); 
            $table->double('unit_price'); 
            $table->json('notices');
            $table->timestamp('deleted_at')->nullable(); 

            $table->primary(['supplier_id', 'product_id']); 

            $table->index('product_id');

            $table->foreign('product_id')->references('id')->on('products') 
                  ->onDelete('restrict') 
                  ->onUpdate('restrict');
            $table->foreign('supplier_id')->references('id')->on('suppliers') 
                  ->onDelete('restrict') 
                  ->onUpdate('restrict');        
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('supplier_products');
    }
}
