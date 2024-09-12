<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVTaskCardsGlobalInfoView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement("
        CREATE OR REPLACE VIEW v_task_cards_global_info AS 
        select 
        card.id AS id,
        card.name AS name,
        card.task_column_id AS task_column_id,
        card.description AS description,
        card.position AS position,
        card.due_datetime AS due_datetime,
        card.done AS done,
        coalesce(comments.nb_comment,0) AS nb_comment,
        coalesce(attachments.nb_attachment,0) AS nb_attachment 
        from (
            (v_active_task_cards card 
            left join (
                select 
                v_active_task_card_attachments.task_card_id AS task_card_id,
                count(v_active_task_card_attachments.id) AS nb_attachment 
                from v_active_task_card_attachments 
                group by v_active_task_card_attachments.task_card_id
            ) attachments on((card.id = attachments.task_card_id))) 
            left join (
                select 
                v_active_task_card_comments.task_card_id AS task_card_id,
                count(v_active_task_card_comments.id) AS nb_comment 
                from v_active_task_card_comments 
                group by v_active_task_card_comments.task_card_id
            ) comments on((card.id = comments.task_card_id))
        );");
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_task_cards_global_info');
    }
}
