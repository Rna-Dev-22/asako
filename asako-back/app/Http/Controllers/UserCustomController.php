<?php

namespace App\Http\Controllers;

use App\Repositories\UserCustomRepository;
use Illuminate\Support\Facades\Mail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use App\Mail\MailCustomRegister;
use App\Mail\NewEmailOtp;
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
        $oldMail = $user->mail;
        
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

        $data = $request->only('first_name', 'last_name', 'contact', 'adresse');
        $newMail = $request->input('mail');

        $updatedOtherFields = false;

        if (!empty($data)) {
            $updatedOtherFields = $this->userRepository->updateProfile($user, $data);
        }

        if (!empty($newMail) && $newMail !== $oldMail) {
            $existingPendingUser = $this->userRepository->findUserWithPendingMail($newMail, $user->id);

            if ($existingPendingUser) {
                 return response()->json([
                    'errors' => ['mail' => ['Cet e-mail est déjà en cours de validation par un autre utilisateur.']]
                ], 422);
            }
            
            $otpData = $this->userRepository->initiateEmailChange($user, $newMail);
            $userName = $user->first_name . ' ' . $user->last_name;

            Mail::to($newMail)->send(new NewEmailOtp(
                $otpData['otp'],
                $userName,
                $otpData['expirationMinutes']
            ));

            return response()->json([
                'message' => "Un code de confirmation a été envoyé à {$newMail}. Veuillez le saisir pour valider le changement.",
                'user' => $user->fresh(),
                'otp_verification_required' => true,
            ]);
        }

        if (!$updatedOtherFields) {
            return response()->json(['message' => 'Rien à mettre à jour.'], 200);
        }
        return response()->json([
            'message' => 'Informations personnelles mises à jour avec succès',
            'user' => $user->fresh(), 
        ]);
    }

    public function confirmNewEmailOtp(Request $request)
    {
        $user = $request->get('auth_user_custom'); 

        $validator = Validator::make($request->all(), [
            'otp_code' => 'required|string|size:6',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $otpCode = $request->input('otp_code');

        if (empty($user->new_mail) || empty($user->email_otp_code) || $user->email_otp_expires_at < now()) {
            return response()->json(['message' => 'Aucune demande de changement d’e-mail en cours ou le code a expiré.'], 400);
        }

        if ($user->email_otp_code !== $otpCode) {
            return response()->json(['message' => 'Code de confirmation incorrect.'], 401);
        }

        $user->mail = $user->new_mail;
        $user->new_mail = null;
        $user->email_otp_code = null;
        $user->email_otp_expires_at = null;
        $user->save();

        return response()->json([
            'message' => 'Votre adresse e-mail a été mise à jour avec succès.', 
            'user' => $user->fresh()
        ]);
    }
    
    public function findActiveByMailUser(Request $request)
    {
        $request->validate([
            'mail' => 'required|email',
        ]);

        $user = $this->userRepository->findActiveByMailUser($request->mail);

        if ($user) {
            return response()->json([
                'exists' => true,
                'user' => $user
            ], 200);
        }

        return response()->json([
            'exists' => false,
            'message' => 'Aucun utilisateur actif avec ce mail'
        ], 200);
    }
    
    public function updatePersonalInfoForAdmin(Request $request, $idCustomer)
    {
        $validator = Validator::make($request->all(), [
            'first_name' => 'nullable|string|max:100',
            'last_name'  => 'nullable|string|max:100',
            'mail'       => 'nullable|email|max:35',
            'contact'    => 'nullable|string',
            'adresse'    => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $updatedUser = $this->userRepository->updatePersonalInfoForAdmin($idCustomer, $request->all());

            if (!$updatedUser) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur introuvable'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'message' => 'Informations mises à jour avec succès',
                'data' => $updatedUser
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur serveur : ' . $e->getMessage()
            ], 500);
        }
    }
}