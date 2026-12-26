<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\LoginRequest;
use App\Http\Requests\Api\RegisterRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Laravel\Fortify\Contracts\TwoFactorAuthenticationProvider;
use Laravel\Fortify\Fortify;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::create([
            'name' => $request->validated('name'),
            'email' => $request->validated('email'),
            'password' => $request->validated('password'),
        ]);

        $token = $user->createToken('api')->plainTextToken;

        return response()->json([
            'success' => true,
            'data' => [
                'user' => $user,
                'token' => $token,
            ],
            'message' => 'Registrasi berhasil.',
        ], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $user = User::where('email', $request->validated('email'))->first();

        if (! $user || ! Hash::check($request->validated('password'), $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Email atau password salah.',
                'code' => 'INVALID_CREDENTIALS',
            ], 401);
        }

        if ($user->hasEnabledTwoFactorAuthentication()) {
            $code = $request->input('two_factor_code');
            $recoveryCode = $request->input('recovery_code');

            if (! $code && ! $recoveryCode) {
                return response()->json([
                    'success' => false,
                    'message' => 'Akun ini memerlukan kode 2FA.',
                    'code' => 'TWO_FACTOR_REQUIRED',
                    'two_factor_required' => true,
                ], 403);
            }

            $valid = false;

            if ($code) {
                $secret = Fortify::currentEncrypter()->decrypt($user->two_factor_secret);
                $valid = app(TwoFactorAuthenticationProvider::class)->verify($secret, $code);
            }

            if (! $valid && $recoveryCode) {
                $codes = $user->recoveryCodes();
                if (in_array($recoveryCode, $codes)) {
                    $user->replaceRecoveryCode($recoveryCode);
                    $valid = true;
                }
            }

            if (! $valid) {
                return response()->json([
                    'success' => false,
                    'message' => 'Kode 2FA tidak valid.',
                    'code' => 'INVALID_TWO_FACTOR',
                ], 401);
            }
        }

        $token = $user->createToken('api')->plainTextToken;

        return response()->json([
            'success' => true,
            'data' => [
                'user' => $user,
                'token' => $token,
            ],
            'message' => 'Login berhasil.',
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $request->user(),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Berhasil logout.',
        ]);
    }
}
