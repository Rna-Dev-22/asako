<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Repositories\ProductItemPictureRepository;

class ProductItemPictureController extends Controller
{
    protected $repository;

    public function __construct(ProductItemPictureRepository $repository)
    {
        $this->repository = $repository;
    }

    public function upload(Request $request, $id)
    {
        $request->validate([
            'picture' => 'required|file|image|max:2048',
        ]);

        $product = $this->repository->upload($id, $request->file('picture'));
        return response()->json([
            'message' => 'Image uploadée avec succès',
            'product' => $product,
        ]);
    }

    public function destroy($id)
    {
        $product = $this->repository->delete($id);
        return response()->json([
            'message' => 'Image supprimée avec succès',
            'product' => $product,
        ]);
    }
}
