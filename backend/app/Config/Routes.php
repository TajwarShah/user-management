<?php

use CodeIgniter\Router\RouteCollection;

/** @var RouteCollection $routes */
$routes->get('/', 'Home::index');

// USER REST API. The cors filter adds the CORS headers; the OPTIONS routes
// exist so that the browser's preflight requests reach that filter.
$routes->group('', ['filter' => 'cors'], static function (RouteCollection $routes): void {
    $routes->get('users', 'Users::index');
    $routes->get('users/(:num)', 'Users::show/$1');
    $routes->post('users', 'Users::create');
    $routes->put('users/(:num)', 'Users::update/$1');
    $routes->delete('users/(:num)', 'Users::delete/$1');

    $routes->options('users', static function (): void {});
    $routes->options('users/(:any)', static function (): void {});
});
