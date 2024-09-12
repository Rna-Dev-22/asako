<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateProjectUserProfilTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('project_user_profils', function (Blueprint $table) {
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('project_id');
            $table->unsignedInteger('profil_id');
            $table->dateTime('deleted_at')->nullable();

            $table->primary(['user_id', 'project_id'], 'pk_project_user_profils');

            $table->foreign('profil_id', 'fk_project_user_profils_profils')
                  ->references('id')
                  ->on('profils')
                  ->onDelete('no action')
                  ->onUpdate('no action');

            $table->foreign('project_id', 'fk_project_user_profils_projects')
                  ->references('id')
                  ->on('projects')
                  ->onDelete('no action')
                  ->onUpdate('no action');

            $table->foreign('user_id', 'fk_project_user_profils_users')
                  ->references('id')
                  ->on('users')
                  ->onDelete('no action')
                  ->onUpdate('no action');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('project_user_profils');
    }
}
