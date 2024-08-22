<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateSuppliersTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('suppliers', function (Blueprint $table) {
            $table->id()->unsigned(); 
            $table->string('name', 100)->collation('utf8mb4_unicode_ci'); 
            $table->json('contact'); 
            $table->text('opening_time')->collation('utf8mb4_unicode_ci')->nullable(); 
            $table->text('location')->collation('utf8mb4_unicode_ci')->nullable(); 
            $table->foreignId('project_id')->constrained('projects')->onDelete('restrict')->onUpdate('restrict');
            $table->timestamp('deleted_at')->nullable();

            // Add index
            $table->index('project_id', 'suppliers_project_id_foreign');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('suppliers');
    }
}
