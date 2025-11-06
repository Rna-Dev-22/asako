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

class UserCustomAuthController extends Controller
{
    protected $userRepository;

    public function __construct(UserCustomRepository $userRepository)
    {
        $this->userRepository = $userRepository;
    }

    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'first_name' => 'required|string|max:100',
            'last_name'  => 'required|string|max:100',
            'mail'       => 'required|string|email|max:35|unique:users,mail',
            'password'   => 'required|string|min:6',
            'contact'    => 'nullable|string|max:20',
            'adresse'    => 'nullable|string|max:255'
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $user = $this->userRepository->create($request->only('first_name', 'last_name', 'mail', 'password', 'contact', 'adresse'));

        Mail::to($user->mail)->send(new MailCustomRegister($user)); 

        return response()->json([
            'message' => 'Inscription réussie',
            'user'    => $user,
            'token'   => $user->custom_token,
            'expires_at' => $user->custom_token_expires_at,
        ], 201);
    }

    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'mail'     => 'required|email',
            'password' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $user = $this->userRepository->findByMail($request->mail);

        if (!$user) {
            return response()->json(['message' => 'Cet email ne possède pas de compte'], 401);
        }
        
        $loginResult = $this->userRepository->attemptLogin($user, $request->password);

        if (!$loginResult) {
            return response()->json(['message' => 'Veuillez vérifier votre mot de passe'], 401);
        }

        if ($user->role !== User::ROLE_CUSTOMER) {
        return response()->json(['message' => 'Vous n’avez pas de compte. Veuillez vous inscrire'], 403);
        }

        return response()->json([
            'message' => 'Connexion réussie',
            'user'    => $loginResult['user'],
            'token'   => $loginResult['token'],
            'expires_at' => $loginResult['expires_at'],
        ]);
    }

    public function logout(Request $request)
    {
        $user = $request->get('auth_user_custom');
        $this->userRepository->invalidateToken($user);

        return response()->json(['message' => 'Déconnexion réussie']);
    }

    public function profile(Request $request)
    {
        $user = $request->get('auth_user_custom');

        return response()->json([
            'message' => 'Profil récupéré avec succès',
            'user' => $user,
        ]);
    }


    public function updatePassword(Request $request)
    {
        $user = $request->get('auth_user_custom');

        $validator = Validator::make($request->all(), [
            'current_password' => 'required|string',
            'new_password'     => 'required|string|min:6|confirmed',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json(['message' => 'Le mot de passe actuel est incorrect.'], 401);
        }

        $updated = $this->userRepository->updatePassword($user, $request->new_password);
        
        if (!$updated) {
            return response()->json(['message' => 'Erreur lors de la mise à jour du mot de passe.'], 500);
        }

        $this->userRepository->invalidateToken($user);

        return response()->json(['message' => 'Mot de passe mis à jour avec succès. Veuillez vous reconnecter.']);
    }
}
