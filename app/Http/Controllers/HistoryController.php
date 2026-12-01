<?php

namespace App\Http\Controllers;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class HistoryController extends Controller
{
    /**
     * Mengambil seluruh history milik akun yang sedang login.
     */
    public function index(Request $request)
    {
        return $this->forwardToAI(
            $request,
            'GET',
            '/history'
        );
    }

    /**
     * Mengambil detail satu history.
     */
    public function show(Request $request, string $id)
    {
        return $this->forwardToAI(
            $request,
            'GET',
            '/history/' . rawurlencode($id)
        );
    }

    /**
     * Menghapus history milik akun yang sedang login.
     */
    public function destroy(Request $request, string $id)
    {
        return $this->forwardToAI(
            $request,
            'DELETE',
            '/history/' . rawurlencode($id)
        );
    }

    /**
     * Meneruskan request beserta Firebase ID Token ke Python.
     */
    private function forwardToAI(
        Request $request,
        string $method,
        string $endpoint
    ) {
        $firebaseToken = $request->bearerToken();

        if (!$firebaseToken) {
            return response()->json([
                'message' => 'Firebase ID Token tidak ditemukan. Silakan login kembali.'
            ], 401);
        }

        $url = rtrim(config('services.ai.url'), '/') . $endpoint;

        try {
            $response = Http::withToken($firebaseToken)
                ->acceptJson()
                ->connectTimeout(5)
                ->timeout(30)
                ->send($method, $url);

            return response()->json(
                $response->json() ?? [
                    'message' => 'Respons AI Service tidak valid.'
                ],
                $response->status()
            );

        } catch (ConnectionException $exception) {
            return response()->json([
                'message' => 'AI Service tidak dapat dihubungi. Pastikan Uvicorn berjalan.'
            ], 502);
        }
    }
}