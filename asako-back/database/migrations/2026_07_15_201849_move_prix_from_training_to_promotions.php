<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class MovePrixFromTrainingToPromotions extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('promotions', function (Blueprint $table) {
            $table->bigInteger('prix')->nullable()->after('rentree');
        });

        DB::statement('
            UPDATE promotions p
            JOIN training t ON t.id = p.training_id
            SET p.prix = t.prix
        ');

        Schema::table('training', function (Blueprint $table) {
            $table->dropColumn('prix');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('training', function (Blueprint $table) {
            $table->bigInteger('prix')->nullable()->after('duree_formation');
        });

        DB::statement('
            UPDATE training t
            JOIN promotions p ON p.training_id = t.id
            SET t.prix = p.prix
            WHERE p.prix IS NOT NULL
        ');

        Schema::table('promotions', function (Blueprint $table) {
            $table->dropColumn('prix');
        });
    }
}
