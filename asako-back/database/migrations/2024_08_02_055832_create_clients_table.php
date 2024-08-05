<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateClientsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('clients', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->string('first_name', 35)->collation('utf8mb4_unicode_ci');
            $table->string('last_name', 35)->collation('utf8mb4_unicode_ci');
            $table->string('mail', 35)->unique()->collation('utf8mb4_unicode_ci');
            $table->string('password', 255)->collation('utf8mb4_unicode_ci');
            $table->json('phones');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('clients');
    }
}
