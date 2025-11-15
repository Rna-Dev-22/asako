<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddClientIdToTaskCardOrdersTable extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('task_card_orders', function (Blueprint $table) {
            $table->foreignId('client_id')
                  ->nullable() 
                  ->constrained('shop_clients') 
                  ->after('task_column_id') 
                  ->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('task_card_orders', function (Blueprint $table) {
            $table->dropForeign(['client_id']); 
            $table->dropColumn('client_id');
        });
    }
}
