<?php

namespace Config;

use CodeIgniter\Config\BaseConfig;

/**
 * Cross-Origin Resource Sharing (CORS) Configuration
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
 */
class Cors extends BaseConfig
{
    /**
     * The default CORS configuration, used by the `cors` filter on the API routes.
     *
     * @var array{
     *      allowedOrigins: list<string>,
     *      allowedOriginsPatterns: list<string>,
     *      supportsCredentials: bool,
     *      allowedHeaders: list<string>,
     *      exposedHeaders: list<string>,
     *      allowedMethods: list<string>,
     *      maxAge: int,
     *  }
     */
    public array $default = [
        // Filled from CORS_ALLOWED_ORIGINS in .env (see the constructor).
        'allowedOrigins'         => [],
        'allowedOriginsPatterns' => [],
        // The API has no cookies or sessions, so credentials stay off.
        'supportsCredentials' => false,
        'allowedHeaders'      => ['Content-Type', 'Accept'],
        'exposedHeaders'      => ['Location'],
        'allowedMethods'      => ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        'maxAge'              => 7200,
    ];

    public function __construct()
    {
        parent::__construct();

        // Comma-separated list of origins allowed to call the API, for example
        // CORS_ALLOWED_ORIGINS = http://localhost:5173
        $origins = (string) env('CORS_ALLOWED_ORIGINS', '');

        $this->default['allowedOrigins'] = array_values(array_filter(array_map(trim(...), explode(',', $origins))));
    }
}
