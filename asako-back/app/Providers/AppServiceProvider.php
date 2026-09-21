<?php

namespace App\Providers;

use App\Repositories\CashMovementTypeRepository;
use App\Repositories\ClientRepository;
use App\Repositories\ProductRepository;
use App\Repositories\ProjectRepository;
use App\Repositories\ProjectTypeRepository;
use App\Repositories\ProjectUserProfilRepository;
use App\Repositories\SupplierProductRepository;
use App\Repositories\SupplierRepository;
use App\Services\CashMovementTypeService;
use Illuminate\Support\ServiceProvider;
use App\Services\ClientService;
use App\Services\PasswordResetService;
use App\Services\ProductService;
use App\Services\ProjectService;
use App\Services\ProjectTypeService;
use App\Services\ProjectUserProfilService;
use App\Services\ProjectUserRoleService;
use App\Services\SupplierProductService;
use App\Services\SupplierService;
use App\Services\UserService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\URL;
use App\Repositories\RoleRepository;
use App\Services\ContactService;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     *
     * @return void
     */
    public function register()
    {

        // Singleton services
        $this->app->singleton(ClientService::class, function ($app) {
            return new ClientService($app->make(ClientRepository::class));
        });
        $this->app->singleton(ProjectService::class, function ($app) {
            return new ProjectService(
                $app->make(ProjectRepository::class),
                $app->make(ProjectUserRoleService::class),
                $app->make(UserService::class),
                $app->make(ProjectUserProfilService::class),
                $app->make(PasswordResetService::class),
                $app->make(RoleRepository::class),
                $app->make(ContactService::class),
                $app->make(ProjectUserProfilRepository::class),
                $app->make(CashMovementTypeRepository::class) 

            );
        });
        $this->app->singleton(ProjectTypeService::class, function ($app) {
            return new ProjectTypeService($app->make(ProjectTypeRepository::class));
        });
        $this->app->singleton(ProductService::class, function ($app) {
            return new ProductService($app->make(ProductRepository::class));
        });
        $this->app->singleton(SupplierProductService::class, function ($app) {
            return new SupplierProductService($app->make(SupplierProductRepository::class));
        });
        $this->app->singleton(SupplierService::class, function ($app) {
            return new SupplierService(
                $app->make(SupplierRepository::class),
                $app->make(ProductService::class),
                $app->make(SupplierProductService::class)
            );
        });
        $this->app->singleton(CashMovementTypeService::class, function ($app) {
            return new CashMovementTypeService($app->make(CashMovementTypeRepository::class));
        });
        $this->app->singleton(ProjectUserProfilService::class, function ($app) {
            return new ProjectUserProfilService($app->make(ProjectUserProfilRepository::class));
        });
        $this->app->bind(
        \App\Repositories\TaskRepository::class,
        function ($app) {
            return new \App\Repositories\TaskRepository();
        }
    );
    }

    /**
     * Bootstrap any application services.
     *
     * @return void
     */
    public function boot()
    {
    }
}
