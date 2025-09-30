<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddStatusToProjectUserRolesTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
         Schema::table('project_user_roles', function (Blueprint $table) {
            $table->tinyInteger('status')->default(1)->after('role_id')->comment('0 = inactif, 1 = actif');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
         Schema::table('project_user_roles', function (Blueprint $table) {
            $table->dropColumn('status');
        });
    }
}
