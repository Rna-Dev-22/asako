<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVNbMembersInProject extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement('
        CREATE OR REPLACE VIEW v_nb_members_in_project AS
        SELECT t.project_id, sum(t.nb) nb
        FROM (
            SELECT 
                project_id,
                count(*) nb 
            FROM v_active_project_user_profils 
            GROUP BY project_id
            UNION ALL
            SELECT project_id, nb
            FROM v_project_init_count
        ) AS t
        GROUP BY t.project_id;
        ');
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_nb_members_in_project');
    }
}
