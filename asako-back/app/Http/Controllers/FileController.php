<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class FileController extends Controller
{
    
    public function getFilesUrl(Request $request)
    {
        $filepath = $request->input('filepath');
        $url = Storage::disk('s3')->temporaryUrl(
            $filepath,
            now()->addMinutes(5)
        );

        return response()->json(['url' => $url], 200);
    }

    public function downloadFiles(Request $request)
    {
        $filePath = $request->input('filepath');

        if (Storage::disk('s3')->exists($filePath)) {
            return Storage::disk('s3')->download($filePath);
        }

        return response()->json(['message' => 'File not found'], 404);
    }
}
