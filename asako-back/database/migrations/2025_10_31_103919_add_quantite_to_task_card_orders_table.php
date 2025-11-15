<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

class AddQuantiteToTaskCardOrdersTable extends Migration
{   
    public function up(): void
    {
        Schema::table('task_card_orders', function (Blueprint $table) {
            $table->integer('quantite')->nullable()->after('price');
        });
    }

    public function down(): void
    {
        if (Schema::hasColumn('task_card_orders', 'quantite')) {
            Schema::table('task_card_orders', function (Blueprint $table) {
                $table->dropColumn('quantite');
            });
        }
    }
}
