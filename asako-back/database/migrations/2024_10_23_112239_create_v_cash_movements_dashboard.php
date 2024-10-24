<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVCashMovementsDashboard extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement('
        CREATE OR REPLACE VIEW v_cash_movements_dashboard AS
        SELECT project_id, year_movement, month_movement, sum(total_inflow) total_inflow, sum(total_outflow) total_outflow, sum(total_profit) total_profit
        FROM (
            SELECT
                project_id,
                YEAR(movement_date) AS year_movement,
                MONTH(movement_date) AS month_movement,
                SUM(total_inflow) AS total_inflow,
                SUM(total_outflow) AS total_outflow,
                SUM(total_inflow) - SUM(total_outflow) AS total_profit
            FROM v_active_cash_movements
            GROUP BY 
                project_id,
                YEAR(movement_date),
                MONTH(movement_date)
            UNION ALL
            SELECT project_id, y, m, total_inflow, total_outflow, total_profit
            FROM v_init_cash_movement_dashboard
        ) as t
        GROUP BY project_id, year_movement, month_movement;
        ');
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_cash_movements_dashboard');
    }
}
