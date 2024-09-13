<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVProjectUserNotInCardLibView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement('
        CREATE VIEW v_project_user_not_in_card_lib AS 
        select 
        v.task_card_id AS task_card_id,
        u.id AS user_id,
        u.first_name AS first_name,
        u.last_name AS last_name,
        u.mail AS mail 
        from (v_project_user_not_in_card v join users u on((v.user_id = u.id)));
        ');
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_project_user_not_in_card_lib');
    }
}
