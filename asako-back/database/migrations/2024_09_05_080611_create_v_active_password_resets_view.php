<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CreateVActivePasswordResetsView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement('
        CREATE VIEW v_active_password_resets AS 
        select 
        password_resets.id AS id,
        password_resets.user_id AS user_id,
        password_resets.token AS token,
        password_resets.expires AS expires 
        from password_resets 
        where (
            (password_resets.expires > curdate()) or (password_resets.expires is null)
        );
        ');
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_active_password_resets');
    }
}
