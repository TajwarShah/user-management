<?php

namespace Tests\Feature;

use App\Models\UserModel;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;

/**
 * Integration tests for the USER REST API: each test sends a real request
 * through routing, filters, controller, validation and the database.
 *
 * They run against the `tests` connection (in-memory SQLite by default), and
 * the schema is rebuilt from the real migrations before every test.
 *
 * @internal
 */
final class UsersApiTest extends CIUnitTestCase
{
    use DatabaseTestTrait;
    use FeatureTestTrait;

    protected $migrate   = true;
    protected $refresh   = true;
    protected $namespace = 'App';

    private const VALID = [
        'first_name' => 'Ada',
        'last_name'  => 'Lovelace',
        'email'      => 'ada@example.com',
        'gender'     => 'female',
        'telephone'  => '+44 20 7946 0958',
        'age'        => 36,
    ];

    /**
     * @param array<string, mixed> $overrides
     */
    private function createUser(array $overrides = []): int
    {
        return model(UserModel::class)->insert(array_merge(self::VALID, $overrides), true);
    }

    /**
     * @return array<mixed>
     */
    private function json(mixed $result): array
    {
        return json_decode($result->getJSON(), true);
    }

    // ---------------------------------------------------------------- GET

    public function testListReturnsAllUsers(): void
    {
        $this->createUser();
        $this->createUser(['email' => 'grace@example.com', 'first_name' => 'Grace']);

        $result = $this->get('users');

        $result->assertStatus(200);
        $body = $this->json($result);
        $this->assertCount(2, $body);
        $this->assertSame('ada@example.com', $body[0]['email']);
        $this->assertSame('Grace', $body[1]['first_name']);
    }

    public function testListIsAnEmptyArrayWhenThereAreNoUsers(): void
    {
        $result = $this->get('users');

        $result->assertStatus(200);
        $this->assertSame([], $this->json($result));
    }

    public function testShowReturnsTheUserWithTypedFields(): void
    {
        $id = $this->createUser();

        $result = $this->get("users/{$id}");

        $result->assertStatus(200);
        $this->assertSame(['id' => $id] + self::VALID, $this->json($result));
    }

    public function testShowReturns404ForUnknownUser(): void
    {
        $result = $this->get('users/999');

        $result->assertStatus(404);
        $this->assertSame('User not found.', $this->json($result)['message']);
    }

    // --------------------------------------------------------------- POST

    public function testCreateStoresTheUserAndReturns201(): void
    {
        $result = $this->withBodyFormat('json')->post('users', self::VALID);

        $result->assertStatus(201);
        $body = $this->json($result);
        $this->assertIsInt($body['id']);
        $this->assertSame(self::VALID, array_diff_key($body, ['id' => true]));
        $this->assertStringEndsWith("/users/{$body['id']}", $result->response()->getHeaderLine('Location'));
        $this->seeInDatabase('user', ['id' => $body['id'], 'email' => 'ada@example.com']);
    }

    public function testCreateAcceptsMissingTelephone(): void
    {
        $payload = self::VALID;
        unset($payload['telephone']);

        $result = $this->withBodyFormat('json')->post('users', $payload);

        $result->assertStatus(201);
        $this->assertNull($this->json($result)['telephone']);
    }

    public function testCreateReturns422WhenRequiredFieldsAreMissing(): void
    {
        $result = $this->withBodyFormat('json')->post('users', ['telephone' => '600111222']);

        $result->assertStatus(422);
        $errors = $this->json($result)['errors'];
        $this->assertSame(['first_name', 'last_name', 'email', 'gender', 'age'], array_keys($errors));
        $this->dontSeeInDatabase('user', ['telephone' => '600111222']);
    }

    public function testCreateReturns422ForInvalidEmailFormat(): void
    {
        $result = $this->withBodyFormat('json')->post('users', ['email' => 'not-an-email'] + self::VALID);

        $result->assertStatus(422);
        $this->assertSame(['email'], array_keys($this->json($result)['errors']));
    }

    public function testCreateReturns422ForDuplicateEmail(): void
    {
        $this->createUser();

        $result = $this->withBodyFormat('json')->post('users', ['first_name' => 'Other'] + self::VALID);

        $result->assertStatus(422);
        $this->assertSame(['email' => 'This email is already in use.'], $this->json($result)['errors']);
        $this->dontSeeInDatabase('user', ['first_name' => 'Other']);
    }

    public function testCreateReturns422ForInvalidGenderAndAge(): void
    {
        $result = $this->withBodyFormat('json')->post('users', ['gender' => 'robot', 'age' => -3] + self::VALID);

        $result->assertStatus(422);
        $this->assertSame(['gender', 'age'], array_keys($this->json($result)['errors']));
    }

    public function testCreateReturns400ForMalformedJson(): void
    {
        $result = $this->withBody('{"first_name": ')->post('users');

        $result->assertStatus(400);
    }

    // ---------------------------------------------------------------- PUT

    public function testUpdateReplacesTheUserAndReturns200(): void
    {
        $id      = $this->createUser();
        $payload = [
            'first_name' => 'Augusta',
            'last_name'  => 'King',
            'email'      => 'augusta@example.com',
            'gender'     => 'other',
            'telephone'  => null,
            'age'        => 37,
        ];

        $result = $this->withBodyFormat('json')->put("users/{$id}", $payload);

        $result->assertStatus(200);
        $this->assertSame(['id' => $id] + $payload, $this->json($result));
        $this->seeInDatabase('user', ['id' => $id, 'email' => 'augusta@example.com', 'telephone' => null]);
    }

    public function testUpdateAllowsKeepingTheSameEmail(): void
    {
        $id = $this->createUser();

        $result = $this->withBodyFormat('json')->put("users/{$id}", ['age' => 40] + self::VALID);

        $result->assertStatus(200);
        $this->assertSame(40, $this->json($result)['age']);
    }

    public function testUpdateReturns422WhenEmailBelongsToAnotherUser(): void
    {
        $this->createUser();
        $id = $this->createUser(['email' => 'grace@example.com']);

        $result = $this->withBodyFormat('json')->put("users/{$id}", self::VALID);

        $result->assertStatus(422);
        $this->assertArrayHasKey('email', $this->json($result)['errors']);
        $this->seeInDatabase('user', ['id' => $id, 'email' => 'grace@example.com']);
    }

    public function testUpdateReturns422ForInvalidData(): void
    {
        $id = $this->createUser();

        $result = $this->withBodyFormat('json')->put("users/{$id}", ['first_name' => '', 'email' => 'nope'] + self::VALID);

        $result->assertStatus(422);
        $this->assertSame(['first_name', 'email'], array_keys($this->json($result)['errors']));
        $this->seeInDatabase('user', ['id' => $id, 'first_name' => 'Ada']);
    }

    public function testUpdateReturns404ForUnknownUser(): void
    {
        $result = $this->withBodyFormat('json')->put('users/999', self::VALID);

        $result->assertStatus(404);
    }

    // ------------------------------------------------------------- DELETE

    public function testDeleteRemovesTheUserAndReturns204(): void
    {
        $id = $this->createUser();

        $result = $this->delete("users/{$id}");

        $result->assertStatus(204);
        $this->assertSame('', (string) $result->response()->getBody());
        $this->dontSeeInDatabase('user', ['id' => $id]);
    }

    public function testDeleteReturns404ForUnknownUser(): void
    {
        $result = $this->delete('users/999');

        $result->assertStatus(404);
    }

    // --------------------------------------------------------------- CORS

    public function testAllowedOriginReceivesCorsHeaders(): void
    {
        $origin = config('Cors')->default['allowedOrigins'][0];

        $result = $this->withHeaders(['Origin' => $origin])->get('users');

        $result->assertStatus(200);
        $result->assertHeader('Access-Control-Allow-Origin', $origin);
    }

    public function testPreflightRequestIsAnswered(): void
    {
        $origin = config('Cors')->default['allowedOrigins'][0];

        $result = $this->withHeaders([
            'Origin'                         => $origin,
            'Access-Control-Request-Method'  => 'PUT',
            'Access-Control-Request-Headers' => 'Content-Type',
        ])->options('users/1');

        $result->assertStatus(204);
        $result->assertHeader('Access-Control-Allow-Origin', $origin);
        $this->assertStringContainsString('PUT', $result->response()->getHeaderLine('Access-Control-Allow-Methods'));
    }
}
