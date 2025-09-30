<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateProductitemsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
        public function up(): void
    {
        Schema::create('productitems', function (Blueprint $table) {
            $table->id();
            $table->text('designation');
            $table->text('description')->nullable();
            $table->decimal('prix_achat', 10, 2);
            $table->decimal('prix_vente', 10, 2);
            $table->decimal('tva', 5, 2)->default(0); 
            $table->string('type_produit')->nullable();
            $table->integer('nombre')->default(0);
            $table->timestamp('delete_at')->nullable(); 
            $table->timestamps(); 
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
        public function down(): void
    {
        Schema::dropIfExists('productitems');
    }
}
