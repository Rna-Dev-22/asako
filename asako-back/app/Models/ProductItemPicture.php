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
        return Storage::disk('s3')->url($path);
    }

    public function deleteFromS3($url)
    {
        $path = parse_url($url, PHP_URL_PATH);
        Storage::disk('s3')->delete($path);
    }
}
