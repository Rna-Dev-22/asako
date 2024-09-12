<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVActiveTaskCardCommentsView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement('
           CREATE VIEW v_active_task_card_comments AS 
            select 
            task_card_comments.id AS id,
            task_card_comments.user_id AS user_id,
            task_card_comments.comment AS comment,
            task_card_comments.task_card_id AS task_card_id,
            task_card_comments.deleted_at AS deleted_at 
            from task_card_comments 
            where (task_card_comments.deleted_at is null);       
        ');
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_active_task_card_comments');
    }
}
