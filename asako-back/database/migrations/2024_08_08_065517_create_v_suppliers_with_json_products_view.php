<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

class CreateVSuppliersWithJsonProductsView extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement("
            CREATE VIEW v_suppliers_with_json_products AS
            SELECT s.*, 
                CASE 
                    WHEN COUNT(p.id) = 0 THEN JSON_ARRAY()
                    ELSE JSON_ARRAYAGG(
                        JSON_OBJECT(
                            'id', p.id,
                            'name', p.name,
                            'description', sp.description,
                            'notices', sp.notices,
                            'unit_price', sp.unit_price
                        )
                    )
                END AS products
            FROM suppliers s
            LEFT JOIN v_supplier_products_active sp ON sp.supplier_id = s.id
            LEFT JOIN products p ON sp.product_id = p.id
            GROUP BY s.id
        ");
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement('DROP VIEW IF EXISTS v_suppliers_with_json_products');
    }
}
