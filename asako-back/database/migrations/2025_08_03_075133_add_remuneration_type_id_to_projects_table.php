<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddRemunerationTypeIdToProjectsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('projects', function (Blueprint $table) {
            $table->unsignedBigInteger('remuneration_type_id')->nullable()->after('project_type_id');
            $table->foreign('remuneration_type_id')->references('id')->on('remuneration_type');
        });
    }

    public function down()
    {
        Schema::table('projects', function (Blueprint $table) {
            $table->dropForeign(['remuneration_type_id']);
            $table->dropColumn('remuneration_type_id');
        });
    }

}
