<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'gemini' => [
        'api_key' => env('GEMINI_API_KEY'),
        'model' => env('GEMINI_MODEL', 'gemini-4-hydrogen'),
        'max_turns' => (int) env('GEMINI_MAX_TURNS', 6),
        'timeout' => (int) env('GEMINI_TIMEOUT', 120),
        'base_url' => env('GEMINI_BASE_URL', 'https://generativelanguage.googleapis.com/v1beta'),
    ],

    'google' => [
        'client_id' => env('GOOGLE_CLIENT_ID'),
        'client_secret' => env('GOOGLE_CLIENT_SECRET'),
        'redirect' => env('GOOGLE_REDIRECT_URI'),
    ],

    'cloudflare_flux' => [
        'account_id' => env('CLOUDFLARE_ACCOUNT_ID'),
        'api_token' => env('CLOUDFLARE_API_TOKEN'),
        'model' => env('CLOUDFLARE_FLUX_MODEL', '@cf/black-forest-labs/flux-1-schnell'),
        'timeout' => (int) env('CLOUDFLARE_FLUX_TIMEOUT', 120),
    ],

    'gemini_tts' => [
        'api_key' => env('GEMINI_TTS_API_KEY') ?: env('GEMINI_API_KEY') ?: env('GEMINI_API_MATERI_KEY'),
        'model' => env('GEMINI_TTS_MODEL', 'gemini-2.5-flash-preview-tts'),
        'voice' => env('GEMINI_TTS_VOICE', 'Kore'),
        'timeout' => (int) env('GEMINI_TTS_TIMEOUT', 120),
        'base_url' => rtrim((string) env('GEMINI_BASE_URL', 'https://generativelanguage.googleapis.com/v1beta'), '/'),
    ],

    'gemini_materi' => [
        'api_key' => env('GEMINI_API_MATERI_KEY') ?: env('GEMINI_API_KEY'),
        'model' => env('GEMINI_MATERI_MODEL', 'gemini-3.8-flash'),
        'fallback_model' => env('GEMINI_MATERI_FALLBACK_MODEL', 'gemini-3.5-flash-lite'),
        'timeout' => (int) env('GEMINI_MATERI_TIMEOUT', 60),
        'base_url' => rtrim((string) env('GEMINI_BASE_URL', 'https://generativelanguage.googleapis.com/v1beta'), '/'),
    ],

    'gemini_lesson' => [
        'model' => env('GEMINI_LESSON_MODEL', 'gemini-3.5-flash-lite'),
        'fallback_model' => env('GEMINI_LESSON_FALLBACK_MODEL', 'gemini-3.1-flash-lite'),
    ],

    // Disiapkan untuk fitur Tanya AI (endpoint-nya belum dibuat)
    'gemini_chat' => [
        'model' => env('GEMINI_CHAT_MODEL', 'gemini-4-hydrogen'),
        'fallback_model' => env('GEMINI_CHAT_FALLBACK_MODEL', 'gemini-3.1-flash-lite'),
    ],

];
