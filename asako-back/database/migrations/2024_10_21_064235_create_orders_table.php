<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateOrdersTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('member_id');
            $table->string('client_name', 100);
            $table->string('contact', 20);
            $table->date('delivery_date')->nullable();
            $table->string('location', 150);
            $table->boolean('is_paid')->default(false);
            $table->unsignedBigInteger('project_id');
            $table->string('notice', 100)->nullable();
            $table->json('products');
            $table->dateTime('create_at');
            $table->double('total_price', 15, 2)->unsigned();
            $table->integer('state')->default(5);
            $table->string('client_facebook_link', 50)->nullable();

            $table->foreign('member_id')->references('id')->on('members')->onDelete('cascade');
            $table->foreign('project_id')->references('id')->on('projects')->onDelete('cascade');
        
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('orders');
    }
}
