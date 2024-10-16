<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class ReplaceVTaskCardMembersLibView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement('
        CREATE OR REPLACE VIEW v_task_card_members_lib AS 
        select 
        u.id AS user_id,
        c.task_card_id AS task_card_id,
        u.first_name AS first_name,
        u.last_name AS last_name,
        u.mail AS mail ,
        u.fcm_token
        from 
        (v_active_task_card_members c join users u on((c.user_id = u.id)));
        ');
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_task_card_members_lib');
    }
}
