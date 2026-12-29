<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class CreatorSeeder extends Seeder
{
    public function run(): void
    {
        // Akun creator hanya dibuat lewat seeder, bukan lewat endpoint register.
        $creator = User::firstOrNew(['email' => 'creator@flipplay.test']);

        $creator->forceFill([
            'name' => 'Creator FlipPlay',
            'password' => 'creator12345', // otomatis di-hash oleh cast 'hashed'
            'role' => User::ROLE_CREATOR,
        ])->save();
    }
}
