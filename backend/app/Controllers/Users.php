<?php

namespace App\Controllers;

use App\Models\UserModel;
use App\Validation\UserRules;
use CodeIgniter\API\ResponseTrait;
use CodeIgniter\Database\Exceptions\DatabaseException;
use CodeIgniter\HTTP\Exceptions\HTTPException;
use CodeIgniter\HTTP\ResponseInterface;

/**
 * JSON REST API for the USER resource.
 *
 * The controller only translates between HTTP and the model: it reads the
 * request, runs validation, and picks the status code.
 */
class Users extends BaseController
{
    use ResponseTrait;

    private UserModel $users;

    public function __construct()
    {
        $this->users = model(UserModel::class);
    }

    /** GET /users */
    public function index(): ResponseInterface
    {
        return $this->respond($this->users->orderBy('id', 'ASC')->findAll());
    }

    /** GET /users/{id} */
    public function show(int $id): ResponseInterface
    {
        $user = $this->users->find($id);

        return $user === null ? $this->userNotFound() : $this->respond($user);
    }

    /** POST /users */
    public function create(): ResponseInterface
    {
        $data = $this->payload();
        if ($data === null) {
            return $this->invalidJson();
        }

        if (! $this->validateData($data, UserRules::rules(), UserRules::messages())) {
            return $this->validationFailed($this->validator->getErrors());
        }

        try {
            $id = $this->users->insert($data, true);
        } catch (DatabaseException $e) {
            return $this->writeFailed($e, $data['email']);
        }

        return $this->respondCreated($this->users->find($id))
            ->setHeader('Location', site_url("users/{$id}"));
    }

    /** PUT /users/{id} — replaces the whole resource. */
    public function update(int $id): ResponseInterface
    {
        if ($this->users->find($id) === null) {
            return $this->userNotFound();
        }

        $data = $this->payload();
        if ($data === null) {
            return $this->invalidJson();
        }

        if (! $this->validateData($data, UserRules::rules($id), UserRules::messages())) {
            return $this->validationFailed($this->validator->getErrors());
        }

        try {
            $this->users->update($id, $data);
        } catch (DatabaseException $e) {
            return $this->writeFailed($e, $data['email'], $id);
        }

        return $this->respond($this->users->find($id));
    }

    /** DELETE /users/{id} */
    public function delete(int $id): ResponseInterface
    {
        if ($this->users->find($id) === null) {
            return $this->userNotFound();
        }

        $this->users->delete($id);

        return $this->respondNoContent();
    }

    /**
     * Reads the JSON body and normalises it to exactly the USER fields:
     * unknown keys are dropped, strings are trimmed, and a missing or blank
     * telephone becomes null. Returns null when the body is not a JSON object.
     *
     * @return array<string, mixed>|null
     */
    private function payload(): ?array
    {
        try {
            $body = $this->request->getJSON(true);
        } catch (HTTPException) {
            return null;
        }

        // A JSON list such as [1, 2] is valid JSON but not an object.
        if (! is_array($body) || ($body !== [] && array_is_list($body))) {
            return null;
        }

        $data = [];

        foreach (UserRules::FIELDS as $field) {
            $value        = $body[$field] ?? null;
            $data[$field] = is_string($value) ? trim($value) : $value;
        }

        if ($data['telephone'] === '') {
            $data['telephone'] = null;
        }

        return $data;
    }

    /**
     * Two requests can pass the is_unique check at the same time; the unique
     * index then rejects the second one. Report that as the same 422 the
     * validation rule would have produced instead of a 500.
     */
    private function writeFailed(DatabaseException $e, mixed $email, ?int $ignoreId = null): ResponseInterface
    {
        $query = $this->users->where('email', $email);
        if ($ignoreId !== null) {
            $query->where('id !=', $ignoreId);
        }

        if ($query->countAllResults() === 0) {
            throw $e;
        }

        return $this->validationFailed(['email' => UserRules::messages()['email']['is_unique']]);
    }

    /**
     * @param array<string, string> $errors field => message
     */
    private function validationFailed(array $errors): ResponseInterface
    {
        return $this->respond([
            'message' => 'Validation failed.',
            'errors'  => $errors,
        ], 422);
    }

    private function userNotFound(): ResponseInterface
    {
        return $this->respond(['message' => 'User not found.'], 404);
    }

    private function invalidJson(): ResponseInterface
    {
        return $this->respond(['message' => 'The request body must be a JSON object.'], 400);
    }
}
