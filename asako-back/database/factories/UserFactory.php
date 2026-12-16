<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class UserFactory extends Factory
{
    /**
     * Utilisateur de l'application (rôle admin = accès à l'espace connecté).
     * Mot de passe : "password".
     *
     * @return array
     */
    public function definition()
    {
        return [
            'first_name' => $this->faker->firstName(),
            'last_name' => $this->faker->lastName(),
            // Colonne limitée à 35 caractères
            'mail' => 'u'.$this->faker->unique()->numberBetween(1, 999999999).'@ex.test',
            'password' => '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
            'role' => User::ROLE_ADMIN,
        ];
    }

    /**
     * Client du catalogue boutique : ne peut pas se connecter à l'espace admin.
     *
     * @return \Illuminate\Database\Eloquent\Factories\Factory
     */
    public function customer()
    {
        return $this->state(fn () => ['role' => 'customer']);
    }
}
