<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVInitCashMovementDashboard extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement('
        CREATE OR REPLACE VIEW v_init_cash_movement_dashboard AS
        SELECT project_id, y.y, m.m, 0 total_inflow, 0 total_outflow, 0 total_profit
        FROM v_all_cash_movements_year as y, v_all_months_index as m
        ');
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_init_cash_movement_dashboard');
    }
}
