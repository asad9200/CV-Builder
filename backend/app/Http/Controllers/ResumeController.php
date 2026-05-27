<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Resume;
use App\Models\ResumeSection;

class ResumeController extends Controller
{
    /**
     * List all resumes for the authenticated user.
     */
    public function index(Request $request)
    {
        $resumes = Resume::with('sections')
            ->where('user_id', $request->user()->id)
            ->orderBy('updated_at', 'desc')
            ->get()
            ->map(function ($resume) {
                $progress = $this->calculateDraftProgress($resume);

                return [
                    'id' => $resume->id,
                    'session_id' => $resume->session_id,
                    'title' => $resume->title ?: ($resume->full_name ? $resume->full_name . "'s CV" : 'Untitled CV'),
                    'full_name' => $resume->full_name,
                    'email' => $resume->email,
                    'template_name' => $resume->template_name ?? 'executive',
                    'accent_color' => $resume->accent_color ?? '#1877F2',
                    'progress' => $progress,
                    'draft_status' => $progress >= 100 ? 'Ready' : 'Draft',
                    'updated_at' => $resume->updated_at,
                    'created_at' => $resume->created_at,
                ];
            });

        return response()->json($resumes);
    }

    /**
     * Get a single resume with its sections.
     */
    public function show(Request $request, $id)
    {
        $resume = Resume::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        $sections = ResumeSection::where('session_id', $resume->session_id)->get();

        return response()->json([
            'resume' => $resume,
            'sections' => $sections,
        ]);
    }

    /**
     * Update resume metadata (title, template, color).
     */
    public function update(Request $request, $id)
    {
        $resume = Resume::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        if ($request->has('title')) $resume->title = $request->input('title');
        if ($request->has('template_name')) $resume->template_name = $request->input('template_name');
        if ($request->has('accent_color')) $resume->accent_color = $request->input('accent_color');
        $resume->save();

        return response()->json($resume);
    }

    /**
     * Delete a resume and its sections.
     */
    public function destroy(Request $request, $id)
    {
        $resume = Resume::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        // Delete related sections and chats
        ResumeSection::where('session_id', $resume->session_id)->delete();
        \App\Models\Chat::where('session_id', $resume->session_id)->delete();
        $resume->delete();

        return response()->json(['message' => 'Resume deleted successfully']);
    }

    /**
     * Save the current builder state to the user's account.
     */
    public function saveFromBuilder(Request $request)
    {
        $request->validate([
            'session_id' => 'required|string',
        ]);

        $sessionId = $request->input('session_id');
        $userId = $request->user()->id;

        $resume = Resume::firstOrCreate(
            ['session_id' => $sessionId],
            ['user_id' => $userId]
        );

        $resume->user_id = $userId;
        if ($request->has('template_name')) $resume->template_name = $request->input('template_name');
        if ($request->has('accent_color')) $resume->accent_color = $request->input('accent_color');
        if ($request->has('title')) {
            $resume->title = $request->input('title');
        } elseif (!$resume->title) {
            $resume->title = $resume->full_name ? $resume->full_name . "'s CV" : 'Draft CV';
        }
        $resume->save();

        return response()->json([
            'message' => 'Resume saved to your account',
            'resume' => $resume->fresh(),
        ]);
    }

    private function calculateDraftProgress(Resume $resume): int
    {
        $sections = $resume->relationLoaded('sections') ? $resume->sections : $resume->sections()->get();

        $filledFields = 0;
        $fields = ['full_name', 'email', 'phone', 'location', 'title', 'summary'];

        foreach ($fields as $field) {
            if (!empty($resume->{$field})) {
                $filledFields += 1;
            }
        }

        $sectionTypes = ['experience', 'education', 'skills', 'projects'];
        foreach ($sectionTypes as $sectionType) {
            if ($this->hasSectionContent($sections, $sectionType)) {
                $filledFields += 1;
            }
        }

        return (int) round(($filledFields / 10) * 100);
    }

    private function hasSectionContent($sections, string $sectionType): bool
    {
        foreach ($sections as $section) {
            if (strtolower((string) $section->type) !== $sectionType) {
                continue;
            }

            $content = $section->content;
            if (is_string($content)) {
                $content = json_decode($content, true);
            }

            if (is_array($content)) {
                foreach ($content as $item) {
                    if (is_string($item) && trim($item) !== '') {
                        return true;
                    }

                    if (is_array($item) && !empty(array_filter($item, fn ($value) => is_string($value) ? trim($value) !== '' : !empty($value)))) {
                        return true;
                    }
                }

                return !empty(array_filter($content, fn ($value) => is_string($value) ? trim($value) !== '' : !empty($value)));
            }

            if (!empty($content)) {
                return true;
            }
        }

        return false;
    }
}
