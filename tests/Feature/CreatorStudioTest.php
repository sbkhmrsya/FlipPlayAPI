<?php

namespace Tests\Feature;

use App\Models\Media;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CreatorStudioTest extends TestCase
{
    use RefreshDatabase;

    private function creator(): User
    {
        return User::factory()->create(['role' => User::ROLE_CREATOR]);
    }

    public function test_regular_user_is_forbidden_from_creator_studio(): void
    {
        $user = User::factory()->create();
        $media = Media::factory()->create();

        $this->actingAs($user, 'api');

        $this->getJson('/api/creator/media')->assertForbidden();
        $this->postJson('/api/creator/media', [
            'judul' => 'X', 'jenis' => 'Anime', 'genre' => 'Action',
        ])->assertForbidden();
        $this->patchJson("/api/creator/media/{$media->id}", ['judul' => 'Y'])->assertForbidden();
        $this->deleteJson("/api/creator/media/{$media->id}")->assertForbidden();
    }

    public function test_creator_can_run_full_crud(): void
    {
        $this->actingAs($this->creator(), 'api');

        $id = $this->postJson('/api/creator/media', [
            'judul' => 'Frieren', 'jenis' => 'Anime', 'genre' => 'Fantasy',
        ])->assertCreated()->json('data.id');

        $this->getJson('/api/creator/media')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson("/api/creator/media/{$id}")->assertOk()->assertJsonPath('data.judul', 'Frieren');
        $this->patchJson("/api/creator/media/{$id}", ['judul' => 'Frieren S2'])
            ->assertOk()->assertJsonPath('data.judul', 'Frieren S2');
        $this->deleteJson("/api/creator/media/{$id}")->assertNoContent();
        $this->assertDatabaseMissing('media', ['id' => $id]);
    }

    public function test_creator_can_upload_thumbnail_to_public_disk(): void
    {
        Storage::fake('public');
        $this->actingAs($this->creator(), 'api');

        $response = $this->postJson('/api/creator/media', [
            'judul' => 'Frieren', 'jenis' => 'Anime', 'genre' => 'Fantasy',
            'thumbnail' => UploadedFile::fake()->image('cover.jpg'),
        ])->assertCreated();

        $path = $response->json('data.thumbnail_path');
        Storage::disk('public')->assertExists($path);
        $this->assertStringContainsString("/storage/{$path}", $response->json('data.thumbnail_url'));
    }

    public function test_invalid_thumbnail_type_and_size_are_rejected(): void
    {
        Storage::fake('public');
        $this->actingAs($this->creator(), 'api');
        $payload = ['judul' => 'Frieren', 'jenis' => 'Anime', 'genre' => 'Fantasy'];

        $this->postJson('/api/creator/media', $payload + [
            'thumbnail' => UploadedFile::fake()->create('script.php', 10, 'text/x-php'),
        ])->assertUnprocessable()->assertJsonValidationErrors(['thumbnail']);

        $this->postJson('/api/creator/media', $payload + [
            'thumbnail' => UploadedFile::fake()->image('big.jpg')->size(3000),
        ])->assertUnprocessable()->assertJsonValidationErrors(['thumbnail']);
    }

    public function test_updating_thumbnail_replaces_old_file_and_delete_removes_it(): void
    {
        Storage::fake('public');
        $this->actingAs($this->creator(), 'api');

        $created = $this->postJson('/api/creator/media', [
            'judul' => 'Frieren', 'jenis' => 'Anime', 'genre' => 'Fantasy',
            'thumbnail' => UploadedFile::fake()->image('a.jpg'),
        ])->assertCreated();
        $id = $created->json('data.id');
        $oldPath = $created->json('data.thumbnail_path');

        // PHP tidak mem-parsing multipart pada PUT/PATCH, jadi gunakan POST + _method (spoofing).
        $updated = $this->post("/api/creator/media/{$id}", [
            '_method' => 'PATCH',
            'thumbnail' => UploadedFile::fake()->image('b.png'),
        ], ['Accept' => 'application/json'])->assertOk();

        $newPath = $updated->json('data.thumbnail_path');
        Storage::disk('public')->assertMissing($oldPath);
        Storage::disk('public')->assertExists($newPath);

        $this->deleteJson("/api/creator/media/{$id}")->assertNoContent();
        Storage::disk('public')->assertMissing($newPath);
    }
}
