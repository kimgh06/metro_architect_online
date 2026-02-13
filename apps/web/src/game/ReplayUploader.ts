import type { Replay } from '@metro/sim';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:2701';

export interface UploadResult {
  success: boolean;
  scoreId?: string;
  score?: number;
  rank?: number;
  error?: string;
}

export async function uploadReplay(
  replay: Replay,
  seasonId: string,
  token: string,
): Promise<UploadResult> {
  try {
    const res = await fetch(`${API_URL}/scores/submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ seasonId, replay }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({ message: 'Upload failed' }));
      return { success: false, error: data.message };
    }

    const data = await res.json();
    return { success: true, scoreId: data.scoreId, score: data.score, rank: data.rank };
  } catch (err) {
    return { success: false, error: 'Connection failed' };
  }
}
