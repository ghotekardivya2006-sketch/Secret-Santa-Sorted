import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    define: {
      'import.meta.env.AMPLIFY_BACKEND_URL': JSON.stringify(
        env.AMPLIFY_BACKEND_URL || process.env.AMPLIFY_BACKEND_URL || '',
      ),
      'import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY': JSON.stringify(
        env.AMPLIFY_BACKEND_PUBLISHABLE_KEY
          || process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY
          || '',
      ),
    },
    plugins: [react()],
  }
})
