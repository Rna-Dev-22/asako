<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddWholesaleFieldsToSupplierProductsTable extends Migration
{
    public function up()
    {
        Schema::table('supplier_products', function (Blueprint $table) {
            $table->integer('wholesale_price')->nullable()->after('unit_price');
            $table->integer('wholesale_min_qty')->nullable()->after('wholesale_price');
        });
    }

    public function down()
    {
        Schema::table('supplier_products', function (Blueprint $table) {
            $table->dropColumn(['wholesale_price', 'wholesale_min_qty']);
        });
    }

}
