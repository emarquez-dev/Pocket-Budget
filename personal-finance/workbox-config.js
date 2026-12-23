
module.exports = {
  globDirectory: 'dist',
  globPatterns: [
    '**/*.{html,json,ico,png,js,wasm,css,svg,woff,woff2,ttf}'
  ],
  globIgnores: [
    'sw.js',
    'workbox-*.js'
  ],
  swDest: 'dist/sw.js',
  maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
  ignoreURLParametersMatching: [
    /^utm_/,
    /^fbclid$/
  ]
};
