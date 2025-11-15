<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('task_card_orders', function (Blueprint $table) {
            $table->dropForeign(['task_column_id']);
        });

        DB::statement('ALTER TABLE task_card_orders MODIFY task_column_id BIGINT UNSIGNED NULL');

        Schema::table('task_card_orders', function (Blueprint $table) {
            $table->foreign('task_column_id')
                ->references('id')
                ->on('task_columns')
                ->onDelete('set null')
                ->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::table('task_card_orders', function (Blueprint $table) {
            $table->dropForeign(['task_column_id']);
        });

        DB::statement('ALTER TABLE task_card_orders MODIFY task_column_id BIGINT UNSIGNED NOT NULL');

        Schema::table('task_card_orders', function (Blueprint $table) {
            $table->foreign('task_column_id')
                ->references('id')
                ->on('task_columns')
                ->onDelete('cascade')
                ->onUpdate('cascade');
        });
    }
};
