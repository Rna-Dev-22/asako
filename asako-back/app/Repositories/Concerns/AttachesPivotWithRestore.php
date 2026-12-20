<?php

namespace App\Repositories\Concerns;

use App\Models\StudentTraining;
use App\Models\TrainerTraining;
use Illuminate\Support\Facades\DB;

/**
 * Rattache des lignes d'une table pivot à suppression douce, en un nombre fixe de requêtes.
 *
 * Pour chaque id lié : la ligne active est laissée telle quelle, la ligne supprimée est restaurée,
 * et une nouvelle ligne est créée s'il n'en existe aucune. La clé primaire des pivots étant le couple
 * (propriétaire, lié), il y a au plus une ligne par couple.
 */
trait AttachesPivotWithRestore
{
    /**
     * @param  class-string<StudentTraining|TrainerTraining>  $pivotClass
     * @param  array<int|string>  $relatedIds
     */
    protected function attachOrRestorePivot(
        string $pivotClass,
        string $ownerColumn,
        int $ownerId,
        string $relatedColumn,
        array $relatedIds
    ): void {
        $relatedIds = array_values(array_unique(array_map('intval', $relatedIds)));

        if (empty($relatedIds)) {
            return;
        }

        DB::transaction(function () use ($pivotClass, $ownerColumn, $ownerId, $relatedColumn, $relatedIds) {
            // 1 requête : toutes les lignes existantes, actives ou supprimées
            $existing = $pivotClass::withTrashed()
                ->where($ownerColumn, $ownerId)
                ->whereIn($relatedColumn, $relatedIds)
                ->get([$relatedColumn, 'deleted_at']);

            $toRestore = $existing->whereNotNull('deleted_at')->pluck($relatedColumn)->all();
            $toCreate = array_diff($relatedIds, $existing->pluck($relatedColumn)->map('intval')->all());

            // 1 requête : restauration groupée
            if (! empty($toRestore)) {
                $pivotClass::onlyTrashed()
                    ->where($ownerColumn, $ownerId)
                    ->whereIn($relatedColumn, $toRestore)
                    ->update(['deleted_at' => null]);
            }

            // 1 requête : insertion groupée (insert() ne remplit pas les horodatages, on les fixe ici)
            if (! empty($toCreate)) {
                $now = now();
                $pivotClass::insert(array_map(fn ($id) => [
                    $ownerColumn => $ownerId,
                    $relatedColumn => $id,
                    'created_at' => $now,
                    'updated_at' => $now,
                ], array_values($toCreate)));
            }
        });
    }
}
