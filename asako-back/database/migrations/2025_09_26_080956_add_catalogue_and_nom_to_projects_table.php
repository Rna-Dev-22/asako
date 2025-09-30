<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddCatalogueAndNomToProjectsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
        public function up(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            $table->boolean('an_bolean_catalogue')->default(false)->after('description');
            $table->string('catalogue_name', 100)->nullable()->unique()->after('an_bolean_catalogue');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
        public function down(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            $table->dropColumn(['an_bolean_catalogue', 'catalogue_name']);
        });
    }
}
