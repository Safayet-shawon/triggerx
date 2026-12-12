'use client';
import { useEffect } from 'react';
import { MARKUP } from '@/engine/markup';
import { bootWhenIntroDone } from '@/engine/boot';

/** Static stage markup (intro iframe + 3D stage). The engine owns everything inside it. */
export default function Stage() {
  useEffect(() => bootWhenIntroDone(), []);
  return <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}
