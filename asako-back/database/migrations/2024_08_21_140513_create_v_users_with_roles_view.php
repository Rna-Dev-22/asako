<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVUsersWithRolesView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement("
            CREATE OR REPLACE VIEW v_users_with_roles AS
            SELECT 
                u.id, 
                u.first_name, 
                u.last_name, 
                u.mail, 
                u.contact, 
                u.password,
                p.project_id,
                CASE 
                WHEN count(p.project_id) = 0 THEN JSON_ARRAY() 
                ELSE 
                    JSON_ARRAYAGG(
                        JSON_OBJECT(
                            'id', r.id,
                            'name', r.name
                        )
                    )
                END AS roles
            FROM users u 
            LEFT JOIN v_active_project_user_roles p ON p.user_id = u.id
            LEFT JOIN roles r ON p.role_id=r.id
            GROUP BY u.id, u.first_name, u.last_name, u.mail, u.contact, u.password, p.project_id;
        ");
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_users_with_roles');
    }
}
