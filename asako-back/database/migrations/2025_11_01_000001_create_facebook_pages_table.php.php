<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateFacebookPagesTable extends Migration
{
    public function up()
    {
        Schema::create('facebook_pages', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('project_id')->nullable(); // <-- retire `after('id')`
            $table->string('page_id')->unique();
            $table->string('name');
            $table->string('access_token');
            $table->boolean('is_connected')->default(true);
            $table->json('metadata')->nullable();
            $table->timestamps();

            $table->foreign('project_id')->references('id')->on('projects')->onDelete('cascade');
            $table->index(['project_id', 'page_id']);
        });
    }

    public function down()
    {
        Schema::table('facebook_pages', function (Blueprint $table) {
            $table->dropForeign(['project_id']);
            $table->dropIndex(['project_id', 'page_id']);
        });

        Schema::dropIfExists('facebook_pages');
    }
}
