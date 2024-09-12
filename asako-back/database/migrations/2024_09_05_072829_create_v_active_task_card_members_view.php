<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVActiveTaskCardMembersView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement('
        CREATE VIEW v_active_task_card_members AS 
        select 
        task_card_members.task_card_id AS task_card_id,
        task_card_members.user_id AS user_id 
        from task_card_members 
        where (task_card_members.deleted_at is null);
        ');
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_active_task_card_members');
    }
}
