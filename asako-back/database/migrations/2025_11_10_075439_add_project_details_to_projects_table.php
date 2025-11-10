<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddProjectInformationsToProjectsTable extends Migration
{

    /**

     * Run the migrations.

     *

     * @return void

     */
    public function up()

    {
        Schema::table('projects', function (Blueprint $table) {

            $table->string('nif', 50)->nullable()->after('remuneration_type_id');
            $table->string('stat', 50)->nullable()->after('nif');
            $table->string('rcs', 50)->nullable()->after('stat');
            $table->string('adress', 250)->after('rcs');
            $table->string('phone_number', 20)->after('adress');
            $table->string('email')->after('phone_number');
        });

    }
    /**

     * Reverse the migrations.

     *

     * @return void

     */

    public function down()

    {

        Schema::table('projects', function (Blueprint $table) {
            $table->dropColumn(['nif','stat','rcs','email','adress', 'phone_number']);
        });
    }
}

