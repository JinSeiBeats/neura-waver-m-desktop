export default [
  {
    files: ['cli/**/*.js', 'tools/**/*.js'],
    rules: {
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      'no-undef': 'off', // Node globals
    },
  },
  {
    ignores: ['node_modules/', 'repos/', 'packages/'],
  },
]
