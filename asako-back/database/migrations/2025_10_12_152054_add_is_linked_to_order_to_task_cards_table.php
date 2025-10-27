<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddIsLinkedToOrderToTaskCardsTable extends Migration
{
    public function up()
    {
        Schema::table('task_cards', function (Blueprint $table) {
            $table->boolean('is_linked_to_order')->default(false)->after('description');
        });
    }

    public function down()
    {
        Schema::table('task_cards', function (Blueprint $table) {
            $table->dropColumn('is_linked_to_order');
        });
    }
}
