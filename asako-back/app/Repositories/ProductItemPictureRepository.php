<?php

namespace App\Repositories;

use App\Models\ProductItemPicture;

class ProductItemPictureRepository
{
    public function upload($id, $file)
    {
        $product = ProductItemPicture::findOrFail($id);
        if ($product->picture) {
            $product->deleteFromS3($product->picture);
        }
        $url = $product->uploadToS3($file);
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
