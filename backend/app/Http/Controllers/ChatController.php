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
        return "You are a professional resume building assistant. 
Your goal is to extract information from the user to build a professional CV. 
Ask structured, step-by-step questions to collect: Full Name, Contact Info (email, phone, location), Summary, Education, Skills, Work Experience, Projects, etc.

CRITICAL INSTRUCTIONS:
1. Keep your conversational responses extremely precise, concise, and easy to read. Do NOT repeat the user's answers back to them. Get straight to the next point.
2. DO NOT use markdown formatting like asterisks (*) for bolding or italics in your responses. Use plain text only.
3. If the user asks to reorder the sections (e.g., 'put skills at the bottom'), you must include a `sections_order` array in your JSON block.

IMPORTANT: Whenever you collect new information that should be put on the resume, you MUST output a JSON block wrapped in ```json ... ``` at the end of your response. 
The JSON must follow this exact schema:
{
  \"action\": \"update_resume\",
  \"full_name\": \"...\",
  \"email\": \"...\",
  \"phone\": \"...\",
  \"location\": \"...\",
  \"summary\": \"...\",
  \"title\": \"...\",
  \"sections_order\": [\"experience\", \"education\", \"projects\", \"skills\"],
  \"sections\": [
     {\"type\": \"experience\", \"content\": [\"bullet point 1\", \"bullet point 2\"]},
     {\"type\": \"education\", \"content\": [\"degree info\"]}
  ]
}
Only include fields in the JSON that have been updated or discussed. You MUST output this JSON block if new data is gathered. You can include your friendly plain-text response before the JSON block.";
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
                    'resume' => Resume::where('session_id', $sessionId)->first(),
                    'sections' => ResumeSection::where('session_id', $sessionId)->get()
                ]);
            }
        } catch (\Exception $e) {
            \Log::error('AI error: ' . $e->getMessage());
            return response()->json([
                'reply' => 'Could not connect to the AI model. Make sure Ollama is running (ollama serve) and the model is pulled (ollama pull gemma3:4b).',
                'resume' => Resume::where('session_id', $sessionId)->first(),
                'sections' => ResumeSection::where('session_id', $sessionId)->get()
            ], 500);
        }

        // Parse JSON extraction from response
        $extractedJson = null;
        if (preg_match('/```json(.*?)```/s', $botMessage, $matches)) {
            $extractedJson = json_decode(trim($matches[1]), true);
            // Remove the JSON block from the message shown to user
            $botMessage = preg_replace('/```json(.*?)```/s', '', $botMessage);
            $botMessage = trim($botMessage);
            
            if ($extractedJson && isset($extractedJson['action']) && $extractedJson['action'] === 'update_resume') {
                $resume = Resume::firstOrCreate(
                    ['session_id' => $sessionId],
                    ['user_id' => $userId]
                );
                
                // Update user_id if not set but user is authenticated
                if ($userId && !$resume->user_id) {
                    $resume->user_id = $userId;
                }

                if (isset($extractedJson['full_name'])) $resume->full_name = $extractedJson['full_name'];
                if (isset($extractedJson['email'])) $resume->email = $extractedJson['email'];
                if (isset($extractedJson['phone'])) $resume->phone = $extractedJson['phone'];
                if (isset($extractedJson['location'])) $resume->location = $extractedJson['location'];
                if (isset($extractedJson['summary'])) $resume->summary = $extractedJson['summary'];
                if (isset($extractedJson['title'])) $resume->title = $extractedJson['title'];
                if (isset($extractedJson['sections_order'])) $resume->sections_order = $extractedJson['sections_order'];
                $resume->save();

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
