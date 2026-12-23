
const http = require('node:http');
const handler = require('serve-handler');

const server = http.createServer((request, response) => {
  return handler(request, response, {
    public: 'dist',
    headers: [
      {
        source: '**/*',
        headers: [
          {
            key: 'Cross-Origin-Embedder-Policy',
            value: 'credentialless',
          },
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin',
          },
        ],
      },
    ],
  });
});

server.listen(8080, '0.0.0.0', () => {
  console.log('Aplicación disponible en http://localhost:8080');
});
