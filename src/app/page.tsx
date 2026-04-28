'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import SplashScreen from '@/components/shared/SplashScreen';
import { getSession } from '@/storage/localStorage';

export default function RootPage() {
  const router = useRouter();
  const routerRef = useRef(router);
  routerRef.current = router;

  useEffect(() => {
    // Spec: splash visible between 800ms and 2000ms
    const timer = setTimeout(() => {
      const session = getSession();
      if (session && session.userId) {
        routerRef.current.replace('/dashboard');
      } else {
        routerRef.current.replace('/login');
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, []); // empty deps — runs once on mount

  return <SplashScreen />;
}