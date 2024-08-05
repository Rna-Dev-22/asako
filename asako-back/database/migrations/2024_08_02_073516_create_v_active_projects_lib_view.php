<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVActiveProjectsLibView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement("
            CREATE VIEW v_active_projects_lib AS
            SELECT
                v.id, v.name, v.description, v.client_id, pt.name project_type
            FROM
                v_active_projects v
            JOIN
                project_types pt
            ON
                v.project_type_id = pt.id
        ");
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_active_projects_lib');
    }
}
