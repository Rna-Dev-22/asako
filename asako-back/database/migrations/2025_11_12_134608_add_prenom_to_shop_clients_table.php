<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddPrenomToShopClientsTable extends Migration
{
    public function up(): void
    {
        Schema::table('shop_clients', function (Blueprint $table) {
            $table->string('prenom', 100)->nullable()->default(null)->after('nom');
        });
    }

    public function down(): void
    {
        Schema::table('shop_clients', function (Blueprint $table) {
            $table->dropColumn('prenom');
        });
    }
}
