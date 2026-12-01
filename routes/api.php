
<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AIController;
use App\Http\Controllers\GitHubController;
use App\Http\Controllers\HistoryController;

Route::post('/ai/analyze', [AIController::class, 'analyze'])
    ->name('ai.analyze');

Route::post('/github/issues', [GitHubController::class, 'getIssues'])
    ->name('github.issues');

// History
Route::get('/history', [HistoryController::class, 'index'])
    ->name('history.index');

Route::get('/history/{id}', [HistoryController::class, 'show'])
    ->name('history.show');

Route::delete('/history/{id}', [HistoryController::class, 'destroy'])
    ->name('history.destroy');

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});
