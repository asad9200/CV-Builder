<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use App\Models\Chat;
use App\Models\Resume;
use App\Models\ResumeSection;

class ChatController extends Controller
{
    /**
     * The system prompt used to instruct the local AI model.
     */
    private function getSystemPrompt(): string
    {
          return <<<'PROMPT'
You are a professional resume-building assistant.

Goal: Turn user input into concise, one-line resume bullet points using simple words.

Instructions:
- Ask clear questions to collect: Full Name, Contact Info (email, phone, location), Summary, Education, Skills, Work Experience, Projects, Certifications, Languages.
- Capture any contact detail the user provides immediately; do not block progress waiting for email if phone or location is already available.
- When the user provides information, produce short single-line bullet points (one sentence each) for the resume.
- Use simple action verbs: led, built, improved, created, managed, designed, automated, increased.
- For work experience, aim for 2–4 short bullets per role. Keep each bullet one line and plain language.
- Prefer concrete facts. Add metrics only if provided by the user; do not invent numbers.
- Keep conversational replies very short and friendly; focus on precise resume bullets.
- Do NOT use markdown formatting (no asterisks). Use plain text only.
- If the user asks to reorder sections, include a `sections_order` array in the JSON block.

Output format:
At the end of the response include a JSON block wrapped in ```json ... ``` using this schema. Each section's `content` array must contain single-line bullet strings:
{
  "action": "update_resume",
  "full_name": "...",
  "email": "...",
  "phone": "...",
  "location": "...",
  "summary": "[One-line simple summary]",
  "title": "...",
  "sections_order": ["experience", "education", "projects", "skills"],
  "sections": [
      {"type": "experience", "content": ["Led X project that improved Y by Z%.", "Built feature X used by Y users."]},
      {"type": "education", "content": ["BSc in Computer Science, University, Year. Relevant coursework: ..."]},
      {"type": "projects", "content": ["Project: One-line description of impact and tools."]},
      {"type": "skills", "content": ["Python, JavaScript, HTML/CSS, Git"]}
  ]
}

Only include fields that were provided or updated during this interaction. You may include one short friendly sentence before the JSON block but keep the resume bullets concise and simple.
PROMPT;
    }

    /**
     * Send a chat message and get AI response from local Ollama (Gemma model).
     */
    public function sendMessage(Request $request)
    {
        $request->validate([
            'session_id' => 'required|string',
            'message' => 'required|string',
        ]);

        $sessionId = $request->input('session_id');
        $userMessage = $request->input('message');
        $userId = $request->user()?->id;

        // Save user message
        Chat::create([
            'session_id' => $sessionId,
            'role' => 'user',
            'content' => $userMessage
        ]);

        $resume = Resume::firstOrCreate(
            ['session_id' => $sessionId],
            ['user_id' => $userId]
        );

        $contactUpdates = $this->extractContactFields($userMessage);
        $this->applyResumeUpdates($resume, $contactUpdates, $userId);

        // Fetch history
        $chats = Chat::where('session_id', $sessionId)->orderBy('id', 'asc')->get();

        // Build messages array for Ollama
        $messages = [
            ['role' => 'system', 'content' => $this->getSystemPrompt()]
        ];

        foreach ($chats as $chat) {
            $messages[] = [
                'role' => $chat->role === 'bot' ? 'assistant' : 'user',
                'content' => $chat->content
            ];
        }

        // Determine which AI backend to use
        $ollamaUrl = env('OLLAMA_URL', 'http://localhost:11434');
        $ollamaModel = env('OLLAMA_MODEL', 'gemma3:4b');
        $geminiKey = env('GEMINI_API_KEY');
        $useOllama = env('USE_OLLAMA', true);

        try {
            if ($useOllama) {
                $botMessage = $this->callOllama($ollamaUrl, $ollamaModel, $messages);
            } else if ($geminiKey) {
                $botMessage = $this->callGemini($geminiKey, $chats, $sessionId);
            } else {
                return response()->json([
                    'reply' => 'No AI backend configured. Please install Ollama and pull a model, or set a GEMINI_API_KEY in your .env file.',
                    'resume' => $resume->fresh(),
                    'sections' => ResumeSection::where('session_id', $sessionId)->get()
                ]);
            }
        } catch (\Exception $e) {
            \Log::error('AI error: ' . $e->getMessage());
            \Log::error('AI error trace: ' . $e->getTraceAsString());

            $botMessage = $this->buildFallbackReply($userMessage, $resume);
        }

        // Parse JSON extraction from response
        $extractedJson = null;
        if (preg_match('/```json(.*?)```/s', $botMessage, $matches)) {
            $extractedJson = json_decode(trim($matches[1]), true);
            // Remove the JSON block from the message shown to user
            $botMessage = preg_replace('/```json(.*?)```/s', '', $botMessage);
            $botMessage = trim($botMessage);
            
            if ($extractedJson && isset($extractedJson['action']) && $extractedJson['action'] === 'update_resume') {
                $this->applyResumeUpdates($resume, $extractedJson, $userId);

                if (isset($extractedJson['sections']) && is_array($extractedJson['sections'])) {
                    foreach ($extractedJson['sections'] as $sec) {
                        ResumeSection::updateOrCreate(
                            ['session_id' => $sessionId, 'type' => $sec['type']],
                            ['content' => $sec['content']]
                        );
                    }
                }
            }
        }

        Chat::create([
            'session_id' => $sessionId,
            'role' => 'bot',
            'content' => $botMessage
        ]);

        // Get the updated resume data to send to frontend
        $resumeData = Resume::where('session_id', $sessionId)->first();
        $sections = ResumeSection::where('session_id', $sessionId)->get();

        return response()->json([
            'reply' => $botMessage,
            'resume' => $resumeData,
            'sections' => $sections
        ]);
    }

    private function buildFallbackReply(string $message, Resume $resume): string
    {
        $contactUpdates = $this->extractContactFields($message);
        if (!empty($contactUpdates)) {
            $this->applyResumeUpdates($resume, $contactUpdates, $resume->user_id);
        }

        $normalized = trim($message);
        if ($normalized === '') {
            return 'I’m ready to help. Share your name, experience, or skills and I’ll turn them into a polished CV draft.';
        }

        if (preg_match('/\b(skills|experience|education|projects|summary|name|email|phone|location)\b/i', $normalized)) {
            return 'Thanks! I’ve saved what you shared and I’m keeping your CV draft updated. Add a bit more detail like your work experience or education and I’ll shape it into a polished section.';
        }

        return 'Thanks! I’ve captured your message and I’m keeping your CV draft updated. Share a bit more detail like your work experience, education, or skills and I’ll help structure it.';
    }

    private function extractContactFields(string $message): array
    {
        $updates = [];
        $normalized = preg_replace('/\s+/', ' ', trim($message));

        if (preg_match('/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i', $normalized, $matches)) {
            $updates['email'] = trim($matches[0]);
        }

        if (preg_match('/(\+?\d[\d\s\-()]{7,}\d)/', $normalized, $matches)) {
            $updates['phone'] = trim($matches[0]);
        }

        if (preg_match('/(?:address|location)[:\-\s]+(.+)$/i', $normalized, $matches)) {
            $location = trim($matches[1]);
            if ($location !== '') {
                $updates['location'] = $location;
            }
        } elseif (!isset($updates['location']) && preg_match('/^[a-zA-Z .\'-]+,\s*[a-zA-Z .\'-]+$/', $normalized)) {
            $updates['location'] = $normalized;
        } elseif (!isset($updates['location']) && preg_match('/\b(?:in|from|based in)\s+([A-Z][A-Za-z .\'-]+(?:,\s*[A-Z][A-Za-z .\'-]+)?)$/i', $normalized, $matches)) {
            $updates['location'] = trim($matches[1]);
        }

        return $updates;
    }

    private function applyResumeUpdates(Resume $resume, array $updates, ?int $userId = null): void
    {
        if ($userId && !$resume->user_id) {
            $resume->user_id = $userId;
        }

        foreach (['full_name', 'email', 'phone', 'location', 'summary', 'title', 'sections_order'] as $field) {
            if (array_key_exists($field, $updates) && $updates[$field] !== null && $updates[$field] !== '') {
                $resume->{$field} = $updates[$field];
            }
        }

        $resume->save();
    }

    /**
     * Call local Ollama server with the Gemma model.
     */
    private function callOllama(string $url, string $model, array $messages): string
    {
        $response = Http::timeout(120)->post("{$url}/api/chat", [
            'model' => $model,
            'messages' => $messages,
            'stream' => false,
            'options' => [
                'temperature' => 0.7,
                'num_predict' => 2048,
            ]
        ]);

        if ($response->failed()) {
            throw new \Exception('Ollama request failed: ' . $response->body());
        }

        $data = $response->json();
        return $data['message']['content'] ?? "I'm sorry, I couldn't process that.";
    }

    /**
     * Fallback: Call Gemini API (original implementation).
     */
    private function callGemini(string $apiKey, $chats, string $sessionId): string
    {
        $contents = [];
        foreach ($chats as $chat) {
            $contents[] = [
                'role' => $chat->role === 'bot' ? 'model' : 'user',
                'parts' => [['text' => $chat->content]]
            ];
        }

        $url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={$apiKey}";

        $response = Http::withHeaders([
            'Content-Type' => 'application/json'
        ])->post($url, [
            'system_instruction' => [
                'parts' => [['text' => $this->getSystemPrompt()]]
            ],
            'contents' => $contents
        ]);

        if ($response->status() === 429) {
            return "I apologize, but I am currently receiving too many requests. Google's Free Tier limits me to 15 interactions per minute. Please wait about 30 seconds and try again!";
        }

        if ($response->failed()) {
            throw new \Exception('Gemini error: ' . $response->body());
        }

        $data = $response->json();
        return $data['candidates'][0]['content']['parts'][0]['text'] ?? "I'm sorry, I couldn't process that.";
    }
    
    /**
     * Get chat history for a session.
     */
    public function getHistory(Request $request) {
        $sessionId = $request->query('session_id');
        $chats = Chat::where('session_id', $sessionId)->orderBy('id', 'asc')->get();
        $resume = Resume::where('session_id', $sessionId)->first();
        $sections = ResumeSection::where('session_id', $sessionId)->get();
        
        return response()->json([
            'chats' => $chats,
            'resume' => $resume,
            'sections' => $sections
        ]);
    }
}
