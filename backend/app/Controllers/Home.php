<?php

namespace App\Controllers;

use CodeIgniter\HTTP\ResponseInterface;

class Home extends BaseController
{
    /** GET / — a small pointer for anyone who opens the API root. */
    public function index(): ResponseInterface
    {
        return $this->response->setJSON([
            'name'      => 'User Management API',
            'endpoints' => ['/users', '/users/{id}'],
        ]);
    }
}
