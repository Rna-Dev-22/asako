<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVTaskColumnsGlobalInfoView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement("
            CREATE OR REPLACE VIEW v_task_columns_global_info AS
            SELECT 
                col.id,     
                col.project_id, 
                col.title, 
                col.position,
                CASE 
                    WHEN count(card.id) = 0 THEN JSON_ARRAY()
                    ELSE 
                        JSON_ARRAYAGG(
                            JSON_OBJECT(
                                'id', card.id,
                                'name', card.name,
                                'task_column_id', col.id,
                                'description', card.description,
                                'nb_comment', card.nb_comment,
                                'nb_attachment', card.nb_attachment,
                                'position', card.position,
                                'due_datetime', card.due_datetime,
                                'done', card.done
                            )
                        ) 
                END as cards
            FROM v_active_task_columns col
            LEFT JOIN v_task_cards_global_info card ON col.id = card.task_column_id
            GROUP BY col.id, col.project_id, col.title, col.position
        ");

    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_task_columns_global_info');
    }
}
