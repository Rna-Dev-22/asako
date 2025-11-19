<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Repositories\ProductItemPictureRepository;

class ProductItemPictureController extends Controller
{
    protected $productItemPictureRepository;

    public function __construct(productItemPictureRepository $productItemPictureRepository)
    {
        $this->productItemPictureRepository = $productItemPictureRepository;
    }

    public function upload(Request $request, $id)
    {
        $request->validate([
            'picture' => 'required|file|image|max:2048',
        ]);

        $product = $this->productItemPictureRepository->upload($id, $request->file('picture'));
        return response()->json([
            'message' => 'Image uploadée avec succès',
            'product' => $product,
        ]);
    }

    public function destroy($id)
    {
        $product = $this->productItemPictureRepository->delete($id);
        return response()->json([
            'message' => 'Image supprimée avec succès',
            'product' => $product,
        ]);
    }
}
