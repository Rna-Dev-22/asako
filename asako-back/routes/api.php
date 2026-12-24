<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CashMovementController;
use App\Http\Controllers\CashMovementExportController;
use App\Http\Controllers\CashMovementTypeController;
use App\Http\Controllers\CashRegisterController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FacebookPageController;
use App\Http\Controllers\FcmController;
use App\Http\Controllers\FileController;
use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\OfferController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\OrderCustomController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProductCustomController;
use App\Http\Controllers\ProductItemController;
use App\Http\Controllers\ProductItemPictureController;
use App\Http\Controllers\ProfilController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\ProjectSettingsController;
use App\Http\Controllers\ProjectTypeController;
use App\Http\Controllers\PromotionController;
use App\Http\Controllers\RemunerationController;
use App\Http\Controllers\RemunerationFixeController;
use App\Http\Controllers\RemunerationPointsController;
use App\Http\Controllers\RemunerationTypeController;
use App\Http\Controllers\ResetPasswordController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\SalaireFixeController;
use App\Http\Controllers\ShopClientController;
use App\Http\Controllers\StudentController;
use App\Http\Controllers\SupplierController;
use App\Http\Controllers\TaskCardOrderController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\TrainingController;
use App\Http\Controllers\UserCustomAuthController;
use App\Http\Controllers\UserCustomController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

Route::put('/payments/{id}', [PaymentController::class, 'update']);

Route::middleware('auth:api')->prefix('v1/projects/{project}')->group(function () {
    Route::post('shop-clients/quick-add', [ShopClientController::class, 'quickAdd']);
    Route::apiResource('shop-clients', ShopClientController::class);
    Route::get('shop-clients/{clientId}/task-card-orders', [TaskCardOrderController::class, 'getOrdersByClient']);
    // Commandes liées aux cartes
    Route::get('task-card-orders', [TaskCardOrderController::class, 'index']);
    Route::post('task-card-orders', [TaskCardOrderController::class, 'store']);
    Route::patch('task-card-orders/{taskCardOrder}', [TaskCardOrderController::class, 'update']);
    Route::get('task-card-orders/by-card/{taskCardId}', [TaskCardOrderController::class, 'showByTaskCardId']);
    Route::delete('task-card-orders/{taskCardId}', [TaskCardOrderController::class, 'destroy']);
    Route::get('/orders', [OrderCustomController::class, 'index']);
    Route::post('facebook/pages', [FacebookPageController::class, 'store']);
    Route::get('facebook/page', [FacebookPageController::class, 'show']);
    Route::delete('facebook/page', [FacebookPageController::class, 'destroy']);
});

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

Route::middleware('auth:api')->prefix('v1/projects/{projectId}')->group(function () {
    // Routes des factures
    Route::get('/invoices', [InvoiceController::class, 'index']);
    Route::get('/invoices/{invoiceId}', [InvoiceController::class, 'show']);
    Route::post('/invoices', [InvoiceController::class, 'store']);
    Route::put('/invoices/{invoiceId}', [InvoiceController::class, 'update']);
    Route::delete('/invoices/{invoiceId}', [InvoiceController::class, 'destroy']);
    Route::get('/invoices/{invoiceId}/pdf', [InvoiceController::class, 'downloadPDF']);
});

Route::group([
    'prefix' => 'v1/remunerations',
], function ($router) {
    Route::post('/pay', [RemunerationController::class, 'pay']);
    Route::post('/unpay', [RemunerationController::class, 'unpay']);
    Route::get('/is-paid', [RemunerationController::class, 'isPaid']);
    Route::get('/all', [RemunerationController::class, 'getAllPaid']);
    Route::delete('/clean-zero', [RemunerationController::class, 'cleanZeroPoint']);
});

Route::group([
    'prefix' => 'v1/auth',
], function ($router) {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/refresh', [AuthController::class, 'refresh']);
    Route::get('/me', [AuthController::class, 'me']);
});

Route::post('/DefinePassword', [ResetPasswordController::class, 'NewPassword']);
Route::post('/forgot-password', [ResetPasswordController::class, 'forgotPassword'])->withoutMiddleware(['auth:sanctum', 'guest']);
Route::post('/reset-password', [ResetPasswordController::class, 'resetPassword'])->withoutMiddleware(['auth:sanctum', 'guest']);
Route::post('/verify-reset-code', [ResetPasswordController::class, 'verifyResetCode']);

Route::prefix('/auth-custom')->group(function () {
    Route::post('/register', [UserCustomAuthController::class, 'register']);
    Route::post('/login', [UserCustomAuthController::class, 'login']);
});

Route::middleware(['auth.custom'])->group(function () {
    Route::post('/logout', [UserCustomAuthController::class, 'logout']);
    Route::get('/profile', [UserCustomAuthController::class, 'profile']);
    Route::get('/orders/custom/{customId}', [OrderCustomController::class, 'getByCustomId']);
    Route::post('/{projectId}/orders', [OrderCustomController::class, 'store']);
    Route::post('/{projectId}/orders/bulk', [OrderCustomController::class, 'storeBulk']);
    Route::post('/profile/update-info', [UserCustomController::class, 'updatePersonalInfo']);
    Route::post('/profile/update-info-admin', [UserCustomController::class, 'updatePersonalInfoForAdmin']);
    Route::post('/profile/confirm-email-otp', [UserCustomController::class, 'confirmNewEmailOtp']);
    Route::post('/profile/update-password', [UserCustomAuthController::class, 'updatePassword']);
    Route::patch('/{project}/task-card-orders/{taskCardOrder}', [TaskCardOrderController::class, 'update']);
    Route::post('/shop-clients/check-email', [ShopClientController::class, 'checkEmail']);
    Route::post('/{project}/shop-clients', [ShopClientController::class, 'store']);
    Route::put('/shop-clients/{id}', [ShopClientController::class, 'updateClientShop']);
    Route::post('/check-mailUser', [UserCustomController::class, 'findActiveByMailUser']);
});

Route::middleware('auth:api')->prefix('customer')->group(function () {
    Route::post('/check-mailUser', [UserCustomController::class, 'findActiveByMailUser']);
    Route::post('/shop-clients/check-email', [ShopClientController::class, 'checkEmail']);
    Route::post('/update-info-admin/{idCustomer}', [UserCustomController::class, 'updatePersonalInfoForAdmin']);
});

Route::group([
    'prefix' => 'v1/projects',
], function ($router) {
    Route::get('/{projectId}/user-profils/{userId}', [ProjectController::class, 'getUserProfilInProject']);
    Route::get('/{projectId}/task-count', [TaskController::class, 'getNbColumn']);
    Route::get('/', [ProjectController::class, 'getClientConnectedProject']);
    Route::get('/types', [ProjectTypeController::class, 'getAllProjectType']);
    Route::get('/{projectId}', [ProjectController::class, 'getProject']);
    Route::post('/', [ProjectController::class, 'createProject']);
    Route::put('/{id}', [ProjectController::class, 'updateProject']);
    Route::delete('/{id}', [ProjectController::class, 'deleteProject']);
    Route::get('/{id}/cataloguebool', [ProjectController::class, 'getCataloguebool']);
    Route::get('/{id}/cataloguename', [ProjectController::class, 'getNomCatalogue']);
    Route::patch('/{id}/cataloguebool', [ProjectController::class, 'updateCataloguebool']);
    Route::patch('/{id}/show-oos', [ProjectController::class, 'updateShowOos']);
    Route::patch('/{id}/cataloguename', [ProjectController::class, 'updateCataloguename']);
    Route::get('/catalogue/check/{name}', [ProjectController::class, 'checkCatalogueName']);
    Route::post('/{projectId}/members', [ProjectController::class, 'addMember']);
    Route::post('/{projectId}/members/{memberId}/resend-email', [ProjectController::class, 'resendEmail']);
    Route::get('/{projectId}/members', [ProjectController::class, 'getMembers']);
    Route::get('/{projectId}/members/{memberId}', [ProjectController::class, 'getMemberById']);
    Route::get('/{projectId}/members/{memberId}/history', [TaskController::class, 'getMemberTaskHistoryPaginated']);
    Route::put('/{projectId}/members/{memberId}', [ProjectController::class, 'updateMember']);
    Route::delete('/{projectId}/members/{memberId}', [ProjectController::class, 'removeMember']);
    Route::get('/{projectId}/cash-registers-flow', [CashRegisterController::class, 'getCashRegisterFlowByProject']);
    Route::get('/{projectId}/flow', [CashRegisterController::class, 'getProjectTotalFlowById']);
    Route::get('/{projectId}/profil', [AuthController::class, 'getProfil']);
    Route::get('/{projectId}/members/{userId}/remuneration-fixe', [ProjectController::class, 'getRemunerationFixe']);
    Route::get('/{projectId}/remuneration-type', [ProjectController::class, 'getRemunerationType']);
    Route::put('/{projectId}/remuneration-type', [ProjectController::class, 'updateRemunerationType']);
    Route::put('/{projectId}/members/{userId}/remuneration-fixe', [RemunerationController::class, 'updateSalaireFixe']);
    Route::get('/{projectId}/remunerations-fixes', [RemunerationFixeController::class, 'getByProject']);
    Route::post('/{projectId}/remunerations-fixes', [RemunerationFixeController::class, 'store']);
    Route::get('/{projectId}/remunerations-fixes-paginated', [RemunerationFixeController::class, 'getFilteredByProjectPaginated']);
    Route::get('/{projectId}/user-roles/{userId}', [ProjectController::class, 'getUserRolesInProject']);
    Route::get('{projectId}/members-filtered', [ProjectController::class, 'getFilteredAndPaginatedMembers']);
    Route::get('/{projectId}/trainers/{userId}/trainings', [TrainingController::class, 'getTrainerTrainingsByUser']);
    Route::post('/{projectId}/trainers/{userId}/trainings/sync', [TrainingController::class, 'syncTrainerTrainings']);

});

Route::prefix('v1/projects/{project}')->group(function () {
    Route::prefix('remunerations')->group(function () {
        Route::get('users/{user}/points/history', [RemunerationPointsController::class, 'history']);
        Route::get('users/{user}/points', [RemunerationPointsController::class, 'monthlyDetails']);
    });
});

Route::group([
    'prefix' => 'v1/remuneration-fixe',
], function () {
    Route::put('/{id}/status', [RemunerationFixeController::class, 'updateStatus']);
    Route::put('/{id}/amounts', [RemunerationFixeController::class, 'updateAmounts']);
    Route::put('/{id}/cash-movement', [RemunerationFixeController::class, 'updateCashMovementLink']);
});

Route::prefix('v1/projects/{projectId}/members/{userId}')->group(function () {
    Route::get('salaire-fixe', [SalaireFixeController::class, 'show']);
    Route::put('salaire-fixe', [SalaireFixeController::class, 'update']);
    Route::get('salaire-fixe/history', [SalaireFixeController::class, 'history']);
});

// Fournisseurs : connexion obligatoire, et appartenance au projet du fournisseur vérifiée dans le contrôleur
Route::group([
    'prefix' => 'v1/suppliers',
    'middleware' => 'auth:api',
], function ($router) {
    Route::post('/', [SupplierController::class, 'createSupplier']);
    Route::get('/', [SupplierController::class, 'getSupplierByProducts']);
    Route::get('/{id}', [SupplierController::class, 'getSupplierById']);
    Route::put('/{id}', [SupplierController::class, 'updateSupplier']);
    Route::post('/{id}/products', [SupplierController::class, 'addSupplierProduct']);
    Route::put('/{supplierId}/products/{productId}/notices', [SupplierController::class, 'updateNotices']);
    Route::put('/{supplierId}/products/{productId}', [SupplierController::class, 'updateSupplierProduct']);
    Route::delete('/{supplierId}/products/{productId}', [SupplierController::class, 'deleteSupplierProduct']);
});

Route::post('v1/validate-supplier', [SupplierController::class, 'validateSupplierInformation'])->middleware('auth:api');

Route::group([
    'prefix' => 'v1/roles',
], function ($router) {
    Route::get('/', [RoleController::class, 'getAllRole']);
});

Route::group([
    'prefix' => 'v1/projects/{projectId}/products',
], function ($router) {
    Route::get('/', [ProductController::class, 'getProductByProject']);
});

Route::group([
    'prefix' => 'v1/projects/{projectId}/cash-movements',
], function ($router) {
    Route::post('/', [CashMovementController::class, 'addCashMovement']);
    Route::get('/', [CashMovementController::class, 'getCashMovement']);
    Route::get('/options', [CashMovementController::class, 'getAllCashMovementOptionByProject']);
    Route::get('/filtered', [CashMovementController::class, 'getFilteredCashMovementByProject']);
    Route::get('/products', [CashMovementController::class, 'getAllProductsByProject']);
    Route::delete('/{cashMovementId}', [CashMovementController::class, 'deleteCashMovement']);
    Route::get('/{cashMovementId}', [CashMovementController::class, 'getCashMovementById']);
    Route::put('/{cashMovementId}', [CashMovementController::class, 'updateCashMovement']);
});

Route::group([
    'prefix' => 'v1/projects/{projectId}/cash-movement-types',
], function ($router) {
    Route::get('/', [CashMovementTypeController::class, 'getCashMovementTypeByProject']);
    Route::post('/', [CashMovementTypeController::class, 'addNewCashMovementType']);
    Route::put('/{cashMovementTypeId}', [CashMovementTypeController::class, 'updateCashMovementType']);
    Route::delete('/{cashMovementTypeId}', [CashMovementTypeController::class, 'deleteCashMovementType']);
});

Route::get('v1/projects/{projectId}/cash-registers-all', [CashRegisterController::class, 'getAllCashRegisterByProject']);
Route::get('v1/projects/{projectId}/cash-movement-types-all', [CashMovementTypeController::class, 'getAllCashMovementTypeByProject']);

Route::group([
    'prefix' => 'v1/projects/{projectId}/cash-registers',
], function ($router) {
    Route::post('/', [CashRegisterController::class, 'saveNewCashRegister']);
    Route::put('/{cashRegisterId}', [CashRegisterController::class, 'updateCashRegister']);
    Route::get('/', [CashRegisterController::class, 'getCashRegisterByProject']);
    Route::delete('/{cashRegisterId}', [CashRegisterController::class, 'deleteCashRegister']);
    Route::get('/{cashRegisterId}/cash-movements', [CashMovementController::class, 'getCashMovementByCashRegister']);
});

Route::group([
    'prefix' => 'v1/projects/{projectId}/task-columns',
], function ($router) {
    Route::put('/{columnId}/title', [TaskController::class, 'modifyColumnTitle']);
    Route::get('/', [TaskController::class, 'getColumnByProject']);
    Route::get('/{columnId}', [TaskController::class, 'getColumnById']);
    Route::delete('/{columnId}', [TaskController::class, 'deleteColumn']);
    Route::post('/', [TaskController::class, 'addColumnToProject']);
    Route::put('/{columnId}/move', [TaskController::class, 'moveColumn']);
});
Route::get('v1/projects/{projectId}/remunerations', [TaskController::class, 'getProjectRemunerationsPaginated']);
Route::get('v1/projects/{projectId}/remunerations/filters-options', [TaskController::class, 'getRemunerationFilterOptions']);

Route::group([
    'prefix' => 'v1/projects/{projectId}/task-columns/{columnId}/task-cards',
], function ($router) {
    Route::post('', [TaskController::class, 'addCardToColumn']);
    Route::delete('/{cardId}', [TaskController::class, 'deleteCard']);
    Route::put('/{taskCardId}/name', [TaskController::class, 'modifyCardName']);
    Route::put('/{taskCardId}/check', [TaskController::class, 'checkCard']);
    Route::put('/{taskCardId}/uncheck', [TaskController::class, 'uncheckCard']);
    Route::put('/{taskCardId}/description', [TaskController::class, 'updateCardDescription']);
    Route::put('/{taskCardId}/move', [TaskController::class, 'moveCard']);
    Route::put('/{taskCardId}/periode', [TaskController::class, 'updateCardPeriode']);
    Route::post('/{cardId}/comments', [TaskController::class, 'addComment']);
    Route::get('/{cardId}/comments', [TaskController::class, 'getCardComments']);
    Route::put('/{cardId}/comments/{commentId}', [TaskController::class, 'modifyComment']);
    Route::delete('/{cardId}/comments/{commentId}', [TaskController::class, 'removeComment']);
    Route::get('/{cardId}/all-members', [TaskController::class, 'getMemberInAndNotInCard']);
    Route::post('/{cardId}/members', [TaskController::class, 'addMemberToCard']);
    Route::delete('/{cardId}/members/{userId}', [TaskController::class, 'removeMemberFromCard']);
    Route::get('/{cardId}/responsible-members/points', [TaskController::class, 'getPointsByResponsible']);
    Route::get('/{taskCardId}', [TaskController::class, 'getTaskCardById']);
    Route::get('/{cardId}/attachments', [TaskController::class, 'getAttachmentsByCard']);
    Route::post('/{taskCardId}/attachments', [TaskController::class, 'addAttachment']);
    Route::delete('/{cardId}/attachments/{attachmentId}', [TaskController::class, 'removeAttachment']);
    Route::post('/{cardId}/responsible-members', [TaskController::class, 'addResponsible']);
    Route::get('/{cardId}/responsible-members', [TaskController::class, 'getResponsibleMembers']);
    Route::get('/{taskCardId}/responsible-members-paginated', [TaskController::class, 'getResponsibleMembersPaginated']);
    Route::get('/{cardId}/responsible-members/search', [TaskController::class, 'searchResponsibleMembers']);
    Route::put('/{cardId}/responsible-members/{userId}/{point}', [TaskController::class, 'updateResponsiblePoint']);
    Route::delete('/{cardId}/responsible-members/{userId}', [TaskController::class, 'deleteResponsible']);

});
Route::get('v1/remuneration-types', [RemunerationTypeController::class, 'index']);
Route::get('v1/projects/{projectId}/tasks', [TaskController::class, 'getTasks']);

Route::group([
    'prefix' => 'v1/profils',
], function () {
    Route::put('/{profilId}', [ProfilController::class, 'updateProfil']);
    Route::get('/', [ProfilController::class, 'getAllProfil']);

});

Route::group([
    'prefix' => 'v1/trainings',
    // Connexion obligatoire, et appartenance au projet de la formation (voir EnsureTrainingAccess)
    'middleware' => ['auth:api', 'training.access'],
], function ($router) {
    Route::get('/types', [TrainingController::class, 'getTrainingTypes']);
    Route::post('/types', [TrainingController::class, 'storeTrainingType']);
    Route::put('/types/{id}', [TrainingController::class, 'updateTrainingType']);
    Route::delete('/types/{id}', [TrainingController::class, 'deleteTrainingType']);
    Route::get('/', [TrainingController::class, 'index']);
    Route::post('/', [TrainingController::class, 'store']);
    Route::get('/filtered', [TrainingController::class, 'getFilteredTrainings']);
    Route::get('/{id}/with-students', [TrainingController::class, 'showWithStudents']);
    Route::post('/{id}/students/bulk-attach', [TrainingController::class, 'bulkAttachStudents']);
    Route::get('/{id}/with-trainers', [TrainingController::class, 'showWithTrainers']);
    Route::post('/{id}/trainers/bulk-attach', [TrainingController::class, 'bulkAttachTrainers']);
    Route::post('/{id}/trainers/sync', [TrainingController::class, 'softSyncTrainers']);
    Route::get('/{id}', [TrainingController::class, 'show']);
    Route::put('/{id}', [TrainingController::class, 'update']);
    Route::delete('/{id}', [TrainingController::class, 'destroy']);
    Route::get('/users/search', [TrainingController::class, 'searchUsers']);
    Route::get('/payments/history/{studentId}/{trainingId}/{promotionId}', [PaymentController::class, 'history']);
    Route::get('/{trainingId}/students/payment-status', [PaymentController::class, 'getStudentsByPaymentStatus']);
});

Route::post('/payments', [PaymentController::class, 'store']);
Route::get('v1/files', [FileController::class, 'getFilesUrl']);
Route::get('v1/files/download', [FileController::class, 'downloadFiles']);
Route::post('v1/contact', [ContactController::class, 'sendQuestion']);
Route::get('v1/notifications', [NotificationController::class, 'getUserNotification']);

// Jeton FCM de l'appareil (notifications push du mobile) : il faut un utilisateur connecté
Route::put('v1/update-device-token', [FcmController::class, 'updateDeviceToken'])->middleware('auth:api');
Route::get('v1/offers', [OfferController::class, 'getAllOffers']);
Route::post('v1/offers/{offerId}', [OfferController::class, 'orderAnOffer']);

Route::get('/v1/notifications', [NotificationController::class, 'getUserNotification']);
Route::put('/v1/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
Route::put('/v1/notifications/read-all', [NotificationController::class, 'markAllAsRead']);
Route::delete('/v1/notifications/all', [NotificationController::class, 'destroyAll']);
Route::delete('/v1/notifications/{id}', [NotificationController::class, 'destroy']);

Route::group([
    'prefix' => 'v1/projects/{projectId}/orders',
], function ($router) {
    Route::post('', [OrderController::class, 'addOrder']);
    Route::get('', [OrderController::class, 'getFilteredOrderByProject']);
    Route::get('/{orderId}', [OrderController::class, 'getOrderById']);
    Route::put('/{orderId}', [OrderController::class, 'updateOrder']);
});
Route::get('v1/order-status', [OrderController::class, 'getOrderStatus']);

Route::group([
    'prefix' => 'v1/projects/{projectId}',
], function ($router) {
    Route::get('valide-year', [DashboardController::class, 'getAllValideYear']);
    Route::get('profits-graphe', [DashboardController::class, 'getProfitDashboardByYear']);
    Route::get('nb-orders', [DashboardController::class, 'getNbOrderInProject']);
    Route::get('nb-members', [DashboardController::class, 'getNbMemberInProject']);
});

Route::group([
    'prefix' => 'v1/projects/{projectId}/students',
], function () {
    Route::get('/', [StudentController::class, 'index']);
    Route::post('/', [StudentController::class, 'store']);
    Route::get('/{id}', [StudentController::class, 'show']);
    Route::put('/{id}', [StudentController::class, 'update']);
    Route::delete('/{id}', [StudentController::class, 'destroy']);
});

Route::group(['prefix' => 'v1/products',
], function () {
    // Écriture réservée aux membres du projet du produit (vérifié dans le contrôleur)
    Route::post('/', [ProductCustomController::class, 'store'])->middleware('auth:api');
    Route::put('/{id}', [ProductCustomController::class, 'update'])->middleware('auth:api');
    Route::delete('/{id}', [ProductCustomController::class, 'destroy'])->middleware('auth:api');
    // Produits de tous les projets : réservé aux utilisateurs connectés (le front passe par v1/projects/{projectId}/products)
    Route::get('/', [ProductCustomController::class, 'index'])->middleware('auth:api');
    Route::get('/{id}', [ProductCustomController::class, 'show']);
    Route::get('/project/{project_id}', [ProductCustomController::class, 'getProductsByProject']);
    Route::get('/search/{projectId}', [ProductCustomController::class, 'searchByProject']);
});

Route::group(['prefix' => 'v1/product-items',
], function () {
    Route::post('/', [ProductItemController::class, 'store']);
    Route::put('/{id}', [ProductItemController::class, 'update']);
    Route::delete('/{id}', [ProductItemController::class, 'destroy']);
    Route::get('/', [ProductItemController::class, 'index']);
    Route::get('/{id}', [ProductItemController::class, 'show']);
    Route::get('/active', [ProductItemController::class, 'getActiveItems']);
    Route::get('/project/{project_id}', [ProductItemController::class, 'getItemsByProject']);
    Route::get('/search/{project_id}', [ProductItemController::class, 'searchByProject']);
    Route::get('/project/{project_id}/valid-items', [ProductItemController::class, 'getValidItemsByProjectAndProducts']);
    Route::get('/project/{project_id}/filter', [ProductItemController::class, 'filterValidItems']);
});

Route::post('/product-items/{id}/picture', [ProductItemPictureController::class, 'upload']);
Route::delete('/product-items/{id}/picture', [ProductItemPictureController::class, 'destroy']);

Route::middleware('auth:api')->prefix('trainings')->group(function () {
    Route::get('{training}/promotions', [PromotionController::class, 'indexByTraining']);
    Route::post('{training}/promotions', [PromotionController::class, 'store']);
});

Route::middleware('auth:api')->prefix('promotions')->group(function () {
    Route::get('{promotion}', [PromotionController::class, 'show']);
    Route::post('{promotion}/students', [PromotionController::class, 'addStudent']);
    Route::delete('{promotion}/students', [PromotionController::class, 'removeStudent']);
    Route::put('/{promotionId}', [PromotionController::class, 'update']);
    Route::delete('/{promotionId}', [PromotionController::class, 'destroy']);
});

Route::get('/test', function () {
    return response()->json(['message' => 'Bonjour']);
});

Route::prefix('v1/projects/{projectId}')->group(function () {
    Route::get('/cash-movements/export/excel', [CashMovementExportController::class, 'exportMovementsExcel']);
    Route::get('/cash-registers/export/excel', [CashMovementExportController::class, 'exportRegistersExcel']);
});

Route::prefix('v1/projects/{projectId}')->middleware('cors')->group(function () {
    Route::get('/cash-movements/export/pdf', [CashMovementExportController::class, 'exportMovementsPdf']);
    Route::get('/cash-registers/export/pdf', [CashMovementExportController::class, 'exportRegistersPdf']);
});

Route::prefix('v1/projects/{projectId}')->group(function () {
    Route::get('/cash-movements-settings', [ProjectSettingsController::class, 'getCashMovementSettings']);
    Route::put('/cash-movements-allowed-profiles', [ProjectSettingsController::class, 'updateAllowedProfiles']);
});
