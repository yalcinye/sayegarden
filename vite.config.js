import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // "assets" yerine "static": /assets altı tarayıcıda 1 yıl saklanıyordu. Yayın anında alınan
  // hatalı bir yanıt da saklanınca ziyaretçi siteyi boş görüyordu.
  build: { assetsDir: 'static' },
})
