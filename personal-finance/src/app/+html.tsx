
import {
  ScrollViewStyleReset,
  useServerDocumentContext,
} from 'expo-router/html';

import type { PropsWithChildren } from 'react';

export default function Root({ children }: PropsWithChildren) {
  const {
    headNodes,
    bodyNodes,
    htmlAttributes,
    bodyAttributes,
  } = useServerDocumentContext();

  return (
    <html lang="es" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />

        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover"
        />

        <meta name="theme-color" content="#151922" />

        <meta
          name="apple-mobile-web-app-capable"
          content="yes"
        />

        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="black-translucent"
        />

        <meta
          name="apple-mobile-web-app-title"
          content="Budget"
        />

        <meta
          name="description"
          content="Aplicación personal para administrar presupuestos y gastos."
        />

        <link rel="manifest" href="/manifest.json" />

        <ScrollViewStyleReset />

        <script dangerouslySetInnerHTML={{ __html: sw }} />

        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        
        {headNodes}
      </head>

      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}

const sw = `
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        console.log(
          'Service Worker registrado:',
          registration.scope
        );
      })
      .catch((error) => {
        console.error(
          'Error registrando Service Worker:',
          error
        );
      });
  });
}
`;
