'use client';

import { useEffect } from 'react';

// Replaces the root layout, so translations and styles are not available here.
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <html lang="vi">
      <body style={{ fontFamily: 'system-ui, sans-serif', display: 'grid', placeContent: 'center', minHeight: '100dvh', margin: 0, padding: 24, textAlign: 'center' }}>
        <h1 style={{ fontSize: 22 }}>Trang chưa tải được</h1>
        <p lang="en">This page didn&apos;t load</p>
        <button type="button" onClick={() => retry()} style={{ padding: '12px 20px', font: 'inherit' }}>Tải lại / Try again</button>
      </body>
    </html>
  );
}
