<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVProjectWithUserProfils extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement("
            CREATE OR REPLACE VIEW v_projects_with_user_profils AS
            SELECT p.id, p.name, p.description, p.client_id, pup.profil_id, pur.user_id, pt.name project_type, pr.name profil
            FROM v_active_projects p
            JOIN v_active_project_user_roles pur
                ON pur.project_id = p.id
            JOIN v_active_project_user_profils pup
                ON pup.project_id = p.id AND pur.user_id = pup.user_id
            JOIN project_types pt 
                ON p.project_type_id = pt.id
            JOIN profils pr
                ON pup.profil_id = pr.id
            GROUP BY p.id, p.name, p.description, p.client_id, pup.profil_id, pur.user_id, pt.name, pr.name 
        ");

    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_projects_with_user_profils');
    }
}
