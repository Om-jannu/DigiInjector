import type { CompileJob } from '@/types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

export const compileService = {
  async compile(code: string): Promise<CompileJob> {
    const response = await fetch(`${API_BASE_URL}/compile`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ code }),
    });

    if (!response.ok) {
      throw new Error('Failed to start compilation');
    }

    return response.json();
  },

  async getStatus(jobId: string): Promise<CompileJob> {
    const response = await fetch(`${API_BASE_URL}/compile/status/${jobId}`);

    if (!response.ok) {
      throw new Error('Failed to get compile status');
    }

    return response.json();
  },

  async downloadHex(hexId: string): Promise<Blob> {
    const response = await fetch(`${API_BASE_URL}/hex/${hexId}`);

    if (!response.ok) {
      throw new Error('Failed to download HEX file');
    }

    return response.blob();
  },
};

