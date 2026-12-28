import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import a11y from 'eslint-plugin-jsx-a11y-x';
import hooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default defineConfig([
  globalIgnores(['.cache/', 'public/', 'public copy2/', '.next/']),
  {
    files: ['**/*.{js,jsx,cjs,mjs}'],
    extends: [js.configs.recommended, a11y.configs.recommended],
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { 'react-hooks': hooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
    },
  },
  {
    files: ['src/**/*.{js,jsx,mjs}'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['*.{js,mjs}', '**/*.cjs', 'scripts/**/*', 'test/**/*', 'src/config/index.js'],
    languageOptions: { globals: globals.node },
  },
  // Gatsby compiles JSX to React.createElement in these files.
  {
    files: ['src/{components,pages}/**/*.js'],
    rules: { 'no-unused-vars': ['error', { varsIgnorePattern: '^React$' }] },
  },
  { files: ['src/components/layout.js'], languageOptions: { globals: { require: 'readonly' } } },
  { files: ['src/components/footer.js'], languageOptions: { globals: { process: 'readonly' } } },
]);
