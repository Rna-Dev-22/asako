<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateRemunerationsFixesTable extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
    {
        Schema::create('remunerations_fixes', function (Blueprint $table) {
        $table->id();
        $table->unsignedBigInteger('user_id');
        $table->unsignedBigInteger('project_id');
        $table->integer('year');
        $table->integer('month');
        $table->integer('salaire')->nullable();      
        $table->integer('prime')->default(0);          
        $table->integer('penalite')->default(0);        
        $table->integer('salaire_total')->nullable();   
        $table->boolean('status')->default(false);      
        $table->timestamps();

        $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
        $table->foreign('project_id')->references('id')->on('projects')->onDelete('cascade');
        $table->unique(['user_id', 'project_id', 'year', 'month']);
    });

    }

    /**
     * Reverse the migrations.
     */
    public function down()
    {
        Schema::dropIfExists('remunerations_fixes');
    }
}
