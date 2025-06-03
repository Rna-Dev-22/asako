<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateViewActiveProjectsWithUsers extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement("
            CREATE VIEW view_active_projects_with_users AS
            SELECT p.id, pur.user_id, pt.name, p.client_id, p.description, p.name AS project_name
            FROM v_active_projects p
            JOIN v_active_project_user_roles pur ON pur.project_id = p.id
            JOIN project_types pt ON p.project_type_id = pt.id
            GROUP BY p.id, p.name, p.description, p.client_id, pur.user_id, pt.name
        ");
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS view_active_projects_with_users');
    }
}
