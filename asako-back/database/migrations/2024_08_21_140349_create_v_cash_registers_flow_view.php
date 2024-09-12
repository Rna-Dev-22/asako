<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVCashRegistersFlowView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement("
            CREATE VIEW v_cash_registers_flow AS 
            select 
                `temp`.`id` AS `id`,
                sum(`temp`.`total_inflow`) AS `total_inflow`,
                sum(`temp`.`total_outflow`) AS `total_outflow`,
                (sum(`temp`.`total_inflow`) - sum(`temp`.`total_outflow`)) AS `total_profit` 
            from (
                select 
                    `cash_registers`.`id` AS `id`,
                    0 AS `total_inflow`,
                    0 AS `total_outflow`,
                    0 AS `total_profit` 
                from `cash_registers` 
                union all 
                select 
                    `v_active_cash_movements`.`cash_register_id` AS `id`,
                    `v_active_cash_movements`.`total_inflow` AS `total_inflow`,
                    `v_active_cash_movements`.`total_outflow` AS `total_outflow`,
                    (`v_active_cash_movements`.`total_inflow` - `v_active_cash_movements`.`total_outflow`) AS `profit` 
                from `v_active_cash_movements`) `temp` 
            group by `temp`.`id`
        ");
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_cash_registers_flow');
    }
}
