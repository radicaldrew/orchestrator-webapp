export const config = {
  VITE_API_URL: import.meta.env.VITE_API_URL || 'https://chat-worker.siply.workers.dev',
  API_URL: import.meta.env.VITE_API_URL || 'https://chat-worker.siply.workers.dev',
  WS_URL: import.meta.env.VITE_WS_URL || 'wss://ws.taskcreator.ai'
};