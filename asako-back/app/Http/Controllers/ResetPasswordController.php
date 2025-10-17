<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Mail\ResetCodeMail;
use App\Models\PasswordReset;
use illuminate\Support\Facades\Log;

class ResetPasswordController extends Controller
{   
    public function forgotPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email'
        ]);

        $email = strtolower(trim($request->email));
        $cacheKey = 'password_reset_' . $email;
        $code = random_int(100000, 999999);

        Cache::put($cacheKey, $code, now()->addMinutes(10));
        $user = User::where('mail', $email)->first();

        if ($user) {
            Mail::to($user->mail)->send(new ResetCodeMail($code)); 
        }

        return response()->json([
            'message' => 'Si cet email est enregistré, vous recevrez un code de réinitialisation (valable 10 minutes).'
        ]);
    }

    public function NewPassword(Request $request)
    {   
        $request->validate([
            'uid' => 'required|uuid',
            'password' => 'required|min:6|confirmed',
        ]);

        $reset = PasswordReset::where('uid', $request->uid)->first();

        if (!$reset) {
            return response()->json([
                'message' => 'Le lien de réinitialisation est invalide ou a déjà été utilisé.'
            ], 404);
        }

        if ($reset->expires && now()->greaterThan($reset->expires)) {
            return response()->json([
                'message' => 'Le lien de réinitialisation a expiré. Veuillez demander un nouveau lien.'
            ], 410);
        }
        
        $user = User::find($reset->user_id);
        if (!$user) {
            return response()->json(['message' => 'Utilisateur introuvable'], 404);
        }

        $user->password = bcrypt($request->password);
        $user->save();
        $reset->delete();

        return response()->json(['message' => 'Mot de passe réinitialisé avec succès']);
    }
    
    public function verifyResetCode(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'code' => 'required|digits:6'
        ]);

        $email = strtolower(trim($request->email));
        $cacheKey = 'password_reset_' . $email;
        $storedCode = Cache::get($cacheKey);

        if (!$storedCode || $storedCode != $request->code) {
            return response()->json(['message' => 'Code de réinitialisation invalide ou expiré.'], 400);
        }

        return response()->json(['message' => 'Code de réinitialisation vérifié avec succès.']);
    }

    public function resetPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'code' => 'required',
            'password' => 'required|min:6|confirmed' 
        ]);

        $email = strtolower(trim($request->email));
        $cacheKey = 'password_reset_' . $email;
        $storedCode = Cache::pull($cacheKey);

        if (!$storedCode || $storedCode != $request->code) {
            return response()->json(['message' => 'Code invalide ou expiré.'], 400);
        }

        $user = User::where('mail', $email)->first();
        if (!$user) {
            return response()->json(['message' => 'Requête invalide.'], 400);
        }

        $user->password = Hash::make($request->password);
        $user->save();
        $user->tokens()->delete();

        return response()->json(['message' => 'Mot de passe réinitialisé avec succès.']);
    }

    public function sayHello(Request $request)
    {
        $name = $request->input('name', 'Invité');

        return response()->json([
            'message' => "Bonjour, $name !"
        ], 200);
    }
}
