'use client';

import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { isPrivatePath } from '@/lib/privateRoutes';
import { markIntroDone } from '@/lib/consent/store';

const CustomCursor = dynamic(() => import('@/components/ui/CustomCursor'), { ssr: false });
const CinemaIntro = dynamic(() => import('@/components/ui/CinemaIntro'), { ssr: false });

export const MethodologySectionLazy = dynamic(
  () => import('@/components/sections/MethodologySection'),
  { ssr: false }
);

export default function ClientProviders() {
  const pathname = usePathname();
  // Décision propriétaire Q3 : pas d'animation CinemaIntro sur /services/* ;
  // logique de consentement inchangée. Un clic payant doit atteindre le
  // formulaire sans écran d'intro ; on signale donc l'intro comme terminée
  // pour que le dialogue de consentement s'ouvre normalement.
  const noIntro = pathname?.startsWith('/services/') ?? false;
  useEffect(() => {
    if (noIntro) markIntroDone();
  }, [noIntro]);
  // D-11 : pas d'intro cinéma ni de curseur custom sur les zones privées.
  if (isPrivatePath(pathname)) return null;
  return (
    <>
      <CustomCursor />
      {!noIntro && <CinemaIntro onDone={markIntroDone} />}
    </>
  );
}
