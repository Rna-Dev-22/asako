<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Repositories\ProductItemPictureRepository;

class ProductItemPictureController extends Controller
{
    protected $ProductItemPictureRepository;

    public function __construct(ProductItemPictureRepository $ProductItemPictureRepository)
    {
        $this->ProductItemPictureRepository = $ProductItemPictureRepository;
    }

    public function upload(Request $request, $id)
    {
        $request->validate([
            'picture' => 'required|file|image|max:2048',
        ]);

        $product = $this->ProductItemPictureRepository->upload($id, $request->file('picture'));
        return response()->json([
            'message' => 'Image uploadée avec succès',
            'product' => $product,
        ]);
    }

    public function destroy($id)
    {
        $product = $this->ProductItemPictureRepository->delete($id);
        return response()->json([
            'message' => 'Image supprimée avec succès',
            'product' => $product,
        ]);
    }
}
