<?php

return [
    'paths' => ['api/*', 'sanctum/csrf-cookie'],
    'allowed_methods' => ['*'],
    'allowed_origins' => [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'https://frontend-fwsn0xdpd-asads-projects-3e719bc1.vercel.app',
        'https://frontend-phi-gray-29.vercel.app',
        'https://frontend-zops41zfb-asads-projects-3e719bc1.vercel.app',
        'https://*.vercel.app',
        'https://*.replit.dev',
    ],
    'allowed_origins_patterns' => [
        '/^https:\/\/.*\.vercel\.app$/',
        '/^https:\/\/.*\.replit\.dev$/',
    ],
    'allowed_headers' => ['*'],
    'exposed_headers' => [],
    'max_age' => 0,
    'supports_credentials' => true,
];
