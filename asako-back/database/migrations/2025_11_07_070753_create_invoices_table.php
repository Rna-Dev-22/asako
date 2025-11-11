<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('invoices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')
                  ->onDelete('cascade')
                  ->onUpdate('cascade');

            $table->string('reference', 50);
            $table->unique(['project_id', 'reference'], 'invoices_project_reference_unique');
            $table->date('date');
            $table->string('client_name', 100)->nullable(); 
            $table->decimal('total_amount', 15, 2)->default(0);
            $table->decimal('paid_amount', 15, 2)->default(0);
            $table->decimal('remaining_amount', 15, 2)->default(0);

            $table->text('notes')->nullable();
            $table->dateTime('deleted_at')->nullable();

            $table->timestamps();

            $table->index('project_id', 'idx_invoices_project_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('invoices');
    }
};
