import 'server-only';
import { checkBotId } from 'botid/server';

// Vercel BotID (niveau Basic, gratuit) sur les formulaires publics. Les routes
// protégées sont déclarées côté client dans src/instrumentation-client.ts.
// En développement et en test, BotID répond toujours « humain ».
// Panne du service de vérification : on laisse passer (un lead perdu coûte plus
// cher qu'un spam ; honeypot, délai minimal et throttle restent actifs).
export async function isBotRequest(): Promise<boolean> {
  try {
    const { isBot } = await checkBotId();
    return isBot;
  } catch (error) {
    console.error('[botid] check failed, request allowed', error);
    return false;
  }
}
