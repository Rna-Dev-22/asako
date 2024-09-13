<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVTaskCardCommentsLibView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement('
        CREATE VIEW v_task_card_comments_lib AS 
        select 
        comment.id AS id,
        comment.user_id AS user_id,
        comment.comment AS comment,
        comment.task_card_id AS task_card_id,
        comment.deleted_at AS deleted_at,
        comment.send_at AS send_at,
        u.first_name AS user_first_name,
        u.last_name AS user_last_name 
        from (task_card_comments comment join users u on((comment.user_id = u.id)));
        ');
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_task_card_comments_lib');
    }
}
