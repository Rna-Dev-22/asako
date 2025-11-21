<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class ReplaceVActiveCashMovementsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
         DB::statement('
         CREATE OR REPLACE VIEW v_active_cash_movements AS
        SELECT
        id,
        member_id,
        cash_register_id,
        cash_movement_type_id AS cash_movement,
        product, 
        supplier_id,
        quantity,
        unit_price,
        discount_amount,
        discount_percentage,
        total_inflow,
        total_outflow,
        project_id,
        deleted_at,
        movement_date
        FROM
        cash_movements
        WHERE
        deleted_at IS NULL; 
            ');
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_active_cash_movements');
    }
}
