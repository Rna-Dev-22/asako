<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVOffersFullInfoView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement("
            CREATE VIEW v_offers_full_info AS
            SELECT o.id, o.title, 
                CASE 
                WHEN count(d.id) = 0 THEN JSON_ARRAY()
                ELSE 
                JSON_ARRAYAGG(
                    JSON_OBJECT(
                        'id', d.id,
                        'label', d.label
                    )
                ) 
                END AS details
            FROM offers o
            JOIN offer_details d
            ON o.id = d.offer_id
            GROUP BY o.id, o.title;
        ");
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_offers_full_info');
    }
}
