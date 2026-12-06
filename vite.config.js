import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configure the automatic JSX runtime so components do not need a global React variable.
export default defineConfig({
  plugins: [react()],
});
