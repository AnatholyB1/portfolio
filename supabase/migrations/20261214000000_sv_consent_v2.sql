-- supabase/migrations/20261214000000_sv_consent_v2.sql
-- Phase 20 (2026-12-14) : nouvelle version du texte de consentement (mesure des annonces Google).
-- sv_consent_log référence sv_consent_versions (version, locale) : sans ces lignes, l'enregistrement
-- du choix de consentement échoue (clé étrangère) dès que le code avec CONSENT_VERSION = 2026-12-v2
-- est en ligne. À appliquer en production AVANT le déploiement du code.
-- Texte verbatim de src/lib/consent/text.ts (gardé par leadsMigration.test.ts). Données seules, idempotent.
insert into public.sv_consent_versions (version, locale, heading, body) values
  ('2026-12-v2', 'fr',
   $c$Votre choix sur les cookies$c$,
   $c$Nous mesurons l'audience du site pour l'améliorer. Avec votre accord, nous utilisons aussi des cookies pour savoir d'où viennent les visiteurs et mesurer l'efficacité de nos annonces Google. Sans votre accord, aucune donnée n'est conservée sur votre appareil. Vous pouvez changer d'avis à tout moment.$c$),
  ('2026-12-v2', 'en',
   $c$Your cookie choice$c$,
   $c$We measure site traffic to improve it. With your consent, we also use cookies to understand where visitors come from and to measure how well our Google ads work. Without your consent, nothing is stored on your device. You can change your mind at any time.$c$),
  ('2026-12-v2', 'th',
   $c$ตัวเลือกคุกกี้ของคุณ$c$,
   $c$เราวัดการเข้าชมเว็บไซต์เพื่อปรับปรุงบริการ หากคุณยินยอม เราจะใช้คุกกี้เพื่อทำความเข้าใจที่มาของผู้เข้าชม และวัดประสิทธิภาพของโฆษณา Google ของเรา หากไม่ยินยอม จะไม่มีข้อมูลถูกเก็บในอุปกรณ์ของคุณ คุณเปลี่ยนใจได้ทุกเมื่อ$c$)
on conflict do nothing;
