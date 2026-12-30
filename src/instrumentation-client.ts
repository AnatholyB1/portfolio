import { initBotId } from 'botid/client/core';

// Toute route qui appelle isBotRequest() doit figurer ici : sans les en-têtes
// ajoutés par ce script, BotID classe la requête comme un robot.
initBotId({
  protect: [
    { path: '/api/contact', method: 'POST' },
    { path: '/api/contact/service', method: 'POST' },
    { path: '/api/simulateur', method: 'POST' },
  ],
});
