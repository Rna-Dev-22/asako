<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVUsersWithProfilInProjectView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement("
            CREATE VIEW v_users_with_profil_in_project AS
            SELECT u.*, p.id profil_id, p.name profil, pup.project_id
            FROM project_user_profils pup
            JOIN profils p ON pup.profil_id = p.id
            JOIN users u ON pup.user_id = u.id

        ");
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_users_with_profil_in_project');
    }
}
