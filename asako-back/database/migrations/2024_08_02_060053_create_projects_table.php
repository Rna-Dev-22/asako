<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateProjectsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('client_id');
            $table->string('name', 100);
            $table->text('description');
            $table->unsignedInteger('project_type_id');
            $table->dateTime('deleted_at')->nullable();

            $table->foreign('client_id')->references('id')->on('clients')->onDelete('no action')->onUpdate('no action');
            $table->foreign('project_type_id')->references('id')->on('project_types')->onDelete('no action')->onUpdate('no action');
        });

        Schema::table('projects', function (Blueprint $table) {
            $table->index('client_id', 'fk_projects_clients');
            $table->index('project_type_id', 'fk_projects_project_types');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('projects');
    }
}
