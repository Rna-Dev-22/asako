<?php

namespace App\Http\Controllers;

use App\Repositories\UserCustomRepository;
use Illuminate\Support\Facades\Mail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use App\Mail\MailCustomRegister;
use App\Models\UserCustom;
use App\Models\User;

class UserCustomController extends Controller
{
    protected $userRepository;

    public function __construct(UserCustomRepository $userRepository)
    {
        $this->userRepository = $userRepository;
    }

    public function updatePersonalInfo(Request $request)
    {
        $user = $request->get('auth_user_custom');
        
        $validator = Validator::make($request->all(), [
            'first_name' => 'sometimes|required|string|max:100',
            'last_name'  => 'sometimes|required|string|max:100',
            'mail'       => 'sometimes|required|string|email|max:35|unique:users,mail,' . $user->id, 
            'contact'    => 'nullable',
            'adresse'    => 'nullable|string|max:255'
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $data = $request->only('first_name', 'last_name', 'mail', 'contact', 'adresse');
        
        $updated = $this->userRepository->updateProfile($user, $data);

        if (!$updated) {
            return response()->json(['message' => 'Erreur lors de la mise à jour du profil.'], 500);
        }

        return response()->json([
            'message' => 'Informations personnelles mises à jour avec succès',
            'user' => $user->fresh(), 
        ]);
    }

}