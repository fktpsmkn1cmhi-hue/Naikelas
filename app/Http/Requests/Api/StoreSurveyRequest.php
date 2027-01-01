<?php

namespace App\Http\Requests\Api;

use Illuminate\Foundation\Http\FormRequest;

class StoreSurveyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'answers' => ['required', 'array', 'min:1'],
            'answers.*.step' => ['sometimes', 'integer'],
            'answers.*.question' => ['sometimes', 'string'],
            'answers.*.answer' => ['sometimes'],
            'answers.background' => ['sometimes', 'string'],
            'answers.major' => ['sometimes', 'string'],
            'answers.interest' => ['sometimes', 'string'],
            'answers.skills' => ['sometimes', 'array'],
            'answers.skills.*' => ['sometimes', 'string'],
            'answers.careerGoal' => ['sometimes', 'string', 'max:255'],
            'answers.weeklyHours' => ['sometimes', 'string'],
            'placement' => ['sometimes', 'array'],
        ];
    }
}
