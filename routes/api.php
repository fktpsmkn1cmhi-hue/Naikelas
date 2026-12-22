<?php

use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\ExportController;
use App\Http\Controllers\Api\Admin\JobListingController;
use App\Http\Controllers\Api\Admin\StatsController;
use App\Http\Controllers\Api\Admin\UserController as AdminUserController;
use App\Http\Controllers\Api\AgentController;
use App\Http\Controllers\Api\ApprovalController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\JobController;
use App\Http\Controllers\Api\MaterialController;
use App\Http\Controllers\Api\RoadmapController;
use App\Http\Controllers\Api\SurveyController;
use App\Http\Middleware\EnsureUserIsAdmin;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    Route::post('/surveys', [SurveyController::class, 'store']);
    Route::get('/surveys/latest', [SurveyController::class, 'latest']);

    Route::post('/agent/runs', [AgentController::class, 'store']);
    Route::get('/agent/runs/{run}', [AgentController::class, 'show']);
    Route::post('/agent/runs/{run}/execute', [AgentController::class, 'execute']);
    Route::post('/agent/runs/{run}/steps/{step}/retry', [AgentController::class, 'retry']);

    Route::post('/agent/approvals/{approval}/decision', [ApprovalController::class, 'decide']);

    Route::get('/roadmaps/active', [RoadmapController::class, 'active']);
    Route::get('/roadmaps/{roadmap}/materials', [MaterialController::class, 'index']);

    Route::get('/jobs', [JobController::class, 'index']);

    Route::middleware(EnsureUserIsAdmin::class)->prefix('admin')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index']);
        Route::get('/users', [AdminUserController::class, 'index']);
        Route::patch('/users/{user}', [AdminUserController::class, 'update']);
        Route::patch('/users/{user}/quota', [AdminUserController::class, 'updateQuota']);
        Route::get('/jobs', [JobListingController::class, 'index']);
        Route::post('/jobs', [JobListingController::class, 'store']);
        Route::put('/jobs/{jobsListing}', [JobListingController::class, 'update']);
        Route::delete('/jobs/{jobsListing}', [JobListingController::class, 'destroy']);
        Route::get('/activity-logs', [StatsController::class, 'activityLogs']);
        Route::get('/stats', [StatsController::class, 'index']);
        Route::get('/export/users', [ExportController::class, 'users']);
        Route::get('/export/stats', [ExportController::class, 'stats']);
    });
});
