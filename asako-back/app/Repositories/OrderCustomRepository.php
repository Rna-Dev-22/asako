<?php

namespace App\Repositories;

use App\Models\OrderCustom;
use Exception;

class OrderCustomRepository
{
    /**
     * Crée un nouvel ordre de commande dans la table task_card_orders.
     *
     * @param array $data Les données validées pour la création.
     * @return OrderCustom
     * @throws Exception
     */
    public function createOrder(array $data): OrderCustom
    {
        try {
            // La méthode create utilise les attributs $fillable du modèle OrderCustom
            $order = OrderCustom::create($data);
            return $order;
        } catch (Exception $e) {
            // Gérer l'erreur, par exemple, si une clé étrangère n'est pas valide
            throw new Exception("Erreur lors de la création de la commande : " . $e->getMessage());
        }
    }

    /**
     * Récupère toutes les commandes de la table task_card_orders.
     *
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public function listOrders()
    {
        // On pourrait ajouter ici des filtres ou une pagination si nécessaire
        return OrderCustom::all();
    }
}
