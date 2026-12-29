import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  test: {
    environment:'jsdom', include:['tests/**/*.test.tsx'], testTimeout:12000,
    environmentOptions:{jsdom:{url:'http://localhost:4317/',pretendToBeVisual:true}},
  },
})
