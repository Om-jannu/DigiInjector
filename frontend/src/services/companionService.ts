const COMPANION_WS_URL = 'ws://localhost:8765';
const COMPANION_HTTP_URL = 'http://localhost:8765';

let ws: WebSocket | null = null;
let reconnectAttempts = 0;
const maxReconnectAttempts = 5;

export const companionService = {
  connect(onMessage: (data: any) => void, onError: (error: Error) => void) {
    try {
      ws = new WebSocket(COMPANION_WS_URL);

      ws.onopen = () => {
        reconnectAttempts = 0;
        onMessage({ type: 'connected', connected: true });
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          onMessage(data);
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };

      ws.onerror = () => {
        onError(new Error('WebSocket connection error'));
      };

      ws.onclose = () => {
        onMessage({ type: 'connected', connected: false });
        if (reconnectAttempts < maxReconnectAttempts) {
          reconnectAttempts++;
          setTimeout(() => {
            this.connect(onMessage, onError);
          }, 2000 * reconnectAttempts);
        }
      };
    } catch (error) {
      onError(error as Error);
    }
  },

  disconnect() {
    if (ws) {
      ws.close();
      ws = null;
    }
  },

  async checkConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${COMPANION_HTTP_URL}/health`);
      return response.ok;
    } catch {
      return false;
    }
  },

  async flashHex(hexData: Blob): Promise<void> {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      throw new Error('Companion app not connected');
    }

    const arrayBuffer = await hexData.arrayBuffer();
    const base64 = btoa(
      String.fromCharCode(...new Uint8Array(arrayBuffer))
    );

    ws.send(
      JSON.stringify({
        type: 'flash',
        hex: base64,
      })
    );
  },

  async detectDigispark(): Promise<boolean> {
    try {
      const response = await fetch(`${COMPANION_HTTP_URL}/detect`);
      const data = await response.json();
      return data.detected || false;
    } catch {
      return false;
    }
  },
};

