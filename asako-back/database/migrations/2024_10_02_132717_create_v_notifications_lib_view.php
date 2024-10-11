<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVNotificationsLibView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement('
        CREATE VIEW v_notifications_lib AS
        SELECT 
            n.id,
            n.created_at,
            n.title,
            n.body,
            n.is_read,
            u.id user_id, 
            u.first_name,
            u.last_name,
            u.mail,
            u.contact,
            p.id project_id,
            p.name project_name
        FROM notifications n
        JOIN users u ON n.user_id = u.id
        JOIN projects p ON n.project_id = p.id;'
        );
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_notifications_lib');
    }
}
