<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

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
            SELECT s.id, s.name, s.contact, s.opening_time, s.location, s.project_id, s.deleted_at, 
                CASE 
                WHEN count(p.id) = 0 THEN JSON_ARRAY()
                ELSE 
                JSON_ARRAYAGG(
                    JSON_OBJECT(
                        'id', p.id,
                        'name', p.name,
                        'unit_price', sp.unit_price,
                        'description', sp.description,
                        'notices', sp.notices
                    )
                ) 
                END AS products
            FROM v_supplier_products_active sp 
            RIGHT JOIN suppliers s ON sp.supplier_id=s.id
            LEFT JOIN products p ON sp.product_id=p.id
            GROUP BY s.id, s.name, s.contact, s.opening_time, s.location, s.project_id, s.deleted_at ;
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
