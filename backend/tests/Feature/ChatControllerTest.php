<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ChatControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_chat_endpoint_accepts_json_requests_without_csrf_redirect(): void
    {
        $response = $this->postJson('/api/chat', [
            'session_id' => 'test-session',
            'message' => 'I am Alex, a software engineer with 5 years of experience.',
        ]);

        $response->assertStatus(200);
        $response->assertJsonStructure([
            'reply',
            'resume',
            'sections',
        ]);
    }
}
