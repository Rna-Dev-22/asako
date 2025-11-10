<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddEmailOtpFieldsToUsersTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('new_mail', 35)->nullable()->after('mail');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->string('email_otp_code', 6)->nullable()->after('new_mail');
        });
        
        Schema::table('users', function (Blueprint $table) {
            $table->timestamp('email_otp_expires_at')->nullable()->after('email_otp_code');
        });
    }
    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['new_mail', 'email_otp_code', 'email_otp_expires_at']);
        });
    }
}
