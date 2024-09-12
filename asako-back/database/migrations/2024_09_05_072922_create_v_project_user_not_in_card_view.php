<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVProjectUserNotInCardView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement('
        CREATE VIEW v_project_user_not_in_card AS 
        select 
        cards.id AS task_card_id,
        project_user.user_id AS user_id 
        from (
            (
            (task_cards cards 
            join task_columns columns on((cards.task_column_id = columns.id))) 
            left join v_active_project_user_profils project_user on((columns.project_id = project_user.project_id))) 
            left join v_active_task_card_members card_members on(((cards.id = card_members.task_card_id) and (card_members.user_id = project_user.user_id))
            )) 
        where (card_members.task_card_id is null);
        ');
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_project_user_not_in_card');
    }
}
