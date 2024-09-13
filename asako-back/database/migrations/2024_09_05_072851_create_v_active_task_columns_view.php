<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVActiveTaskColumnsView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement('
        CREATE VIEW v_active_task_columns AS 
        select 
        task_columns.id AS id,
        task_columns.project_id AS project_id,
        task_columns.title AS title,
        task_columns.position AS position 
        from task_columns 
        where (task_columns.deleted_at is null);
        ');
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_active_task_columns');
    }
}
