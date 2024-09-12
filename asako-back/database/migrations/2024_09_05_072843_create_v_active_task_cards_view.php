<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVActiveTaskCardsView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement('
        CREATE OR REPLACE VIEW v_active_task_cards AS 
        select 
        task_cards.id AS id,
        task_cards.task_column_id AS task_column_id,
        task_cards.name AS name,
        task_cards.position AS position,
        task_cards.start_date AS start_date,
        task_cards.due_datetime AS due_datetime,
        task_cards.description AS description,
        task_cards.done AS done
        from task_cards 
        where (task_cards.deleted_at is null);
        ');
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_active_task_cards');
    }
}
