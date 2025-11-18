<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class ModifyPaymentDateInStudentPaymentsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('student_payments', function (Blueprint $table) {
            $table->dropColumn('payment_date'); 
        });

        Schema::table('student_payments', function (Blueprint $table) {
            $table->timestamp('payment_date')->nullable()->after('amount'); 
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('student_payments', function (Blueprint $table) {
            $table->dropColumn('payment_date');
        });

        Schema::table('student_payments', function (Blueprint $table) {
            $table->date('payment_date')->nullable()->after('amount');
        });
    }
}
