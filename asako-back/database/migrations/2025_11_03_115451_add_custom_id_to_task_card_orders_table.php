<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddCustomIdToTaskCardOrdersTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
        public function up(): void
    {
        Schema::table('task_card_orders', function (Blueprint $table) {
            $table->unsignedBigInteger('custom_id')->nullable()->after('client_id');

            $table->foreign('custom_id')
                  ->references('id')
                  ->on('users')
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
            $table->dropForeign(['custom_id']);
            $table->dropColumn('custom_id');
        });
    }
}
