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
            'answers' => ['required', 'array'],
            'answers.background' => ['required', 'string'],
            'answers.major' => ['required', 'string'],
            'answers.interest' => ['required', 'string', 'in:Web & Aplikasi Digital,Administrasi Kantor & Data,Desain Grafis & Konten Sosial Media,Customer Service & Operasional Bisnis'],
            'answers.skills' => ['required', 'array', 'min:1'],
            'answers.skills.*' => ['string'],
            'answers.careerGoal' => ['required', 'string', 'max:255'],
            'answers.weeklyHours' => ['required', 'string'],
        ];
    }
}
