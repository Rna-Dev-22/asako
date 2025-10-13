<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateTaskCardOrdersTable extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
    {
        Schema::create('task_card_orders', function (Blueprint $table) {
            $table->id();

            //Référence à la carte (tâche)
            $table->foreignId('task_card_id')
                ->constrained('task_cards')
                ->onDelete('cascade')
                ->onUpdate('cascade');

            //Référence à la colonne de la carte
            $table->foreignId('task_column_id')
                ->constrained('task_columns')
                ->onDelete('cascade')
                ->onUpdate('cascade');

            //Champs optionnels
            $table->string('client_name', 100)->default('Non renseigné');
            $table->string('contact_number', 50)->default('Non renseigné');
            $table->date('delivery_date')->nullable();
            $table->string('delivery_location', 150)->default('Non renseigné');
            $table->string('product_type', 100)->default('Non renseigné');
            $table->double('price', 15, 2)->nullable();
            $table->boolean('is_paid')->default(false);

            $table->timestamps(); 
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down()
    {
        Schema::dropIfExists('task_card_orders');
    }
}
