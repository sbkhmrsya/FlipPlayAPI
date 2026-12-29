<?php

return [

    // Hanya endpoint API yang dibuka untuk akses lintas origin
    'paths' => ['api/*'],

    'allowed_methods' => ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],

    // Alamat frontend yang boleh mengakses API
    'allowed_origins' => [
        'http://localhost:5500',
        'http://127.0.0.1:5500',
        'http://localhost:5173',
        'http://127.0.0.1:5173',
    ],

    'allowed_origins_patterns' => [],

    // Authorization dibutuhkan untuk mengirim token JWT
    'allowed_headers' => ['Content-Type', 'Accept', 'Authorization', 'X-Requested-With'],

    'exposed_headers' => [],

    'max_age' => 0,

    // false karena autentikasi memakai Bearer token, bukan cookie
    'supports_credentials' => false,

];
