<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;

class SearchController extends Controller
{
    // Recherche par nom, prénom ou téléphone
    public function search(Request $request)
    {
        $query = $request->input('q');
        $users = User::where('first_name', 'like', "%$query%")
            ->orWhere('last_name', 'like', "%$query%")
            ->orWhere('contact', 'like', "%$query%")
            ->get();

        return response()->json($users);
    }
}
