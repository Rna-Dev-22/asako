<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVTaskColumnWithNbCardsView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement('
        CREATE VIEW v_task_column_with_nb_cards AS 
        select 
        col.id AS id,
        col.project_id AS project_id,
        col.title AS title,
        col.position AS position,
        count(card.id) AS nb_card 
        from (
            v_active_task_columns col 
            left join v_active_task_cards card on((col.id = card.task_column_id))) 
            group by col.id,col.project_id,col.title,col.position;
        ');
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_task_column_with_nb_cards');
    }
}
