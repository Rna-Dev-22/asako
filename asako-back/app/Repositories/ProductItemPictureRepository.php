<?php

namespace App\Repositories;

use App\Models\ProductItemPicture;

class ProductItemPictureRepository
{
    public function upload($id, $file)
    {
        $product = ProductItemPicture::findOrFail($id);

        // Supprimer ancienne image si existe
        if ($product->picture) {
            $product->deleteFromS3($product->picture);
        }

        // Upload nouvelle image
        $url = $product->uploadToS3($file);

        // Sauvegarder l’URL dans la table
        $product->update(['picture' => $url]);

        return $product;
    }

    public function delete($id)
    {
        $product = ProductItemPicture::findOrFail($id);
        if ($product->picture) {
            $product->deleteFromS3($product->picture);
            $product->update(['picture' => null]);
        }
        return $product;
    }
}
