<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

class CreateVMemberWithRolesView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement("
            CREATE VIEW v_member_with_roles AS
            SELECT m.id, m.name, m.contact, m.project_id, 
                CASE WHEN count(r.id) = 0 THEN JSON_ARRAY()
                ELSE
                    JSON_ARRAYAGG(
                        JSON_OBJECT(
                            'id', r.id,
                            'name', r.name
                        )
                    ) 
                END AS roles
            FROM v_active_member_roles mr
            JOIN roles r ON mr.role_id=r.id
            RIGHT JOIN v_active_members m ON mr.member_id=m.id
            GROUP BY m.id, m.name, m.contact, m.project_id");
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_member_with_roles');
    }
}
