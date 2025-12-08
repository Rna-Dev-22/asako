<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::statement('DROP VIEW IF EXISTS v_suppliers_with_json_products');

        DB::statement("
            CREATE VIEW v_suppliers_with_json_products AS
            SELECT 
                s.id,
                s.name,
                s.location,
                s.contact,
                s.opening_time,
                s.project_id,
                JSON_ARRAYAGG(
                    JSON_OBJECT(
                        'id', sp.product_id,
                        'name', p.name,
                        'unit_price', sp.unit_price,
                        'wholesale_price', sp.wholesale_price,
                        'wholesale_min_qty', sp.wholesale_min_qty,
                        'description', sp.description,
                        'notices', sp.notices
                    )
                ) AS products
            FROM suppliers s
            LEFT JOIN supplier_products sp ON sp.supplier_id = s.id AND sp.deleted_at IS NULL
            LEFT JOIN products p ON p.id = sp.product_id
            GROUP BY s.id, s.name, s.location, s.contact, s.opening_time, s.project_id;

        ");

    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement('DROP VIEW IF EXISTS v_suppliers_with_json_products');
    }
};
