<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class UpdateProductsAndProductItemsTables extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropForeign(['product_id']); 
            $table->dropColumn('product_id'); 
        });

        Schema::table('product_items', function (Blueprint $table) {
            $table->dropColumn('type_produit'); 
        });

        Schema::table('product_items', function (Blueprint $table) {
            $table->unsignedBigInteger('type_produit')->after('tva');

            $table->foreign('type_produit')
                ->references('id')
                ->on('products')
                ->onDelete('cascade')
                ->onUpdate('cascade');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down(): void
    {
        Schema::table('product_items', function (Blueprint $table) {
            $table->dropForeign(['type_produit']);
            $table->dropColumn('type_produit');
        });

        Schema::table('product_items', function (Blueprint $table) {
            $table->string('type_produit', 255)->nullable();
        });

        Schema::table('products', function (Blueprint $table) {
            $table->unsignedBigInteger('product_id')->nullable();
            $table->foreign('product_id')
                ->references('id')
                ->on('product_items')
                ->onDelete('cascade')
                ->onUpdate('cascade');
        });
    }
}
