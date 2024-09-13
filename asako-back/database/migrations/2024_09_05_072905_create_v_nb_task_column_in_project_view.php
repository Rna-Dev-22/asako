<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVNbTaskColumnInProjectView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement('
        CREATE VIEW v_nb_task_column_in_project AS 
        select 
        p.id AS id,
        count(col.id) AS nb_column 
        from (projects p 
        left join v_active_task_columns col on((p.id = col.project_id))) 
        group by p.id;
        ');
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_nb_task_column_in_project');
    }
}
