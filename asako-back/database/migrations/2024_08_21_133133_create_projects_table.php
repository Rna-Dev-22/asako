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
            $table->id()->unsigned(); 
            $table->foreignId('client_id')->constrained('users')->onDelete('no action')->onUpdate('no action'); 
            $table->string('name', 100)->collation('utf8mb4_unicode_ci'); 
            $table->text('description')->collation('utf8mb4_unicode_ci'); 
            $table->foreignId('project_type_id')->constrained('project_types')->onDelete('no action')->onUpdate('no action'); 
            $table->timestamp('deleted_at')->nullable(); 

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
