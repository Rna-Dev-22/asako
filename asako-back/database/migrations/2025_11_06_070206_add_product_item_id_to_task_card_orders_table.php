<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddProductItemIdToTaskCardOrdersTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::table('task_card_orders', function (Blueprint $table) {
            $table->unsignedBigInteger('product_item_id')->nullable()->after('custom_id');

            $table->foreign('product_item_id')
                ->references('id')
                ->on('product_items')
                ->onDelete('set null') 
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
        Schema::table('task_card_orders', function (Blueprint $table) {
            $table->dropForeign(['product_item_id']);
            $table->dropColumn('product_item_id');
        });
    }
}
