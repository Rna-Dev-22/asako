<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use App\Models\User;

class TestController extends Controller
{
    public function sayHello(Request $request)
    {
        $name = $request->input('name', 'Invité');

        return response()->json([
            'message' => "Bonjour, $name !"
        ], 200);
    }
}
