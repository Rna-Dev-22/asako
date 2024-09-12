<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVCashRegistersFlowLibView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement("
            CREATE VIEW v_cash_registers_flow_lib AS
            SELECT c.id, c.name, c.project_id, v.total_inflow, v.total_outflow, v.total_profit
            FROM v_cash_registers_flow v
            JOIN cash_registers c ON v.id = c.id;
        ");
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_cash_registers_flow_lib');
    }
}
