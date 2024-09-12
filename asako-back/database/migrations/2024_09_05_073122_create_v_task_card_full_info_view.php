<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVTaskCardFullInfoView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement("
        CREATE VIEW v_task_card_full_info AS 
        select 
        card.id AS id,
        card.task_column_id AS task_column_id,
        c.title AS column_title,
        card.name AS name,
        card.start_date AS start_date,
        card.due_datetime AS due_datetime,
        card.description AS description,
        coalesce(comments.comments,json_array()) AS comments,
        coalesce(attachments.attachments,json_array()) AS attachments 
        from (
        ((task_cards card join task_columns c on((card.task_column_id = c.id))) 
            left join (
                select 
                v_task_card_comments_lib.task_card_id AS task_card_id,
                json_arrayagg(
                    json_object(
                        'id',v_task_card_comments_lib.id,
                        'comment',v_task_card_comments_lib.comment,
                        'send_at',v_task_card_comments_lib.send_at,
                        'user_id',v_task_card_comments_lib.user_id,
                        'user_first_name',v_task_card_comments_lib.user_first_name,
                        'user_last_name',v_task_card_comments_lib.user_last_name
                    )
                ) AS comments 
                from v_task_card_comments_lib 
                group by v_task_card_comments_lib.task_card_id) comments 
            on((card.id = comments.task_card_id))) 
            left join (
                select 
                v_task_card_attachments_lib.task_card_id AS task_card_id,
                json_arrayagg(
                    json_object(
                        'id',v_task_card_attachments_lib.id,
                        'filename',v_task_card_attachments_lib.filename,
                        'attachment',v_task_card_attachments_lib.attachment,
                        'send_at',v_task_card_attachments_lib.send_at,
                        'user_id',v_task_card_attachments_lib.user_id,
                        'user_first_name',v_task_card_attachments_lib.user_first_name,
                        'user_last_name',v_task_card_attachments_lib.user_last_name
                    )
                ) AS attachments 
                from v_task_card_attachments_lib 
                group by v_task_card_attachments_lib.task_card_id
            ) attachments on((card.id = attachments.task_card_id))
        );");
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_task_card_full_info');
    }
}
