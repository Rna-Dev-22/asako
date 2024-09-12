<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVActiveProjectsLibAllView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement("
            CREATE VIEW v_active_projects_lib_all AS 
            select 
                `v`.`id` AS `id`,
                `v`.`name` AS `name`,
                `v`.`description` AS `description`,
                `v`.`client_id` AS `client_id`,
                `pt`.`name` AS `project_type`,
                `v`.`project_type_id` AS `project_type_id` 
            from (`v_active_projects` `v` 
            join `project_types` `pt` on((`v`.`project_type_id` = `pt`.`id`)))

        ");
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_active_projects_lib_all');
    }
}
