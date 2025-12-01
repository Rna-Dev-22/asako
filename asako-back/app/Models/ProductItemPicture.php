<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class ProductItemPicture extends Model
{
    protected $table = 'product_items';
    protected $fillable = ['picture'];

    public function uploadToS3($file)
    {
        $path = $file->store('products', 's3');

        Storage::disk('s3')->setVisibility($path, 'public');

        return $path;
    }

    public function deleteFromS3($path)
    {
        Storage::disk('s3')->delete($path); 
    }

}
