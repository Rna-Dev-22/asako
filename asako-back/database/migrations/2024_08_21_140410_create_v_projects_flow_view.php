<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVProjectsFlowView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement("
            CREATE VIEW v_projects_flow AS
            SELECT temp.id, sum(total_inflow) total_inflow, sum(total_outflow) total_outflow, sum(total_profit) total_profit
            FROM (
                SELECT id, 0 total_inflow, 0 total_outflow, 0 total_profit
                FROM projects
                UNION ALL 
                SELECT project_id AS id, total_inflow, total_outflow, total_inflow - total_outflow AS total_profit
                FROM cash_movements 
            ) as temp
            GROUP BY temp.id
        ");
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_projects_flow');
    }
}
