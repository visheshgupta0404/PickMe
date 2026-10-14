import React from 'react';

export const PrivacyPage = () => (
  <article className="max-w-3xl mx-auto p-6 space-y-5 dark:text-slate-200 text-slate-800">
    <h1 className="text-3xl font-bold">Chat privacy and player safety</h1>
    <p>PickMe is a fictional social deduction game with AI participants. Do not share passwords, private contact details or sensitive personal information in a room.</p>
    <h2 className="text-xl font-semibold">What the game stores</h2>
    <p>Room state includes display names, chosen avatars, messages, game results, hashed session credentials and reports. Messages are visible to participants. Reports are visible to the room host. Local typing signals contain your name and avatar, never the text of an unfinished message.</p>
    <p>Room data expires after six hours and is removed by the running server. At most 80 recent messages, bounded game history and 50 reports are retained per room. The server stores no account profile. Your browser stores room recovery credentials and settings; leaving the room revokes your session credential. Host removal also revokes access.</p>
    <h2 className="text-xl font-semibold">AI processing</h2>
    <p>Messages and recent conversation context may be sent to the operator-configured AI provider to generate fictional dialogue, and to the suspicion service for analysis. The provider's own retention and privacy terms apply. Suspicion scores are experimental hints, not reliable judgments about people.</p>
    <h2 className="text-xl font-semibold">Your controls</h2>
    <p>Use Chat safety to hide another participant's messages on your screen or report them to the host. Hosts can review reports and remove connected players. Hiding is local and does not erase room history. Reports are not monitored by a global support team; play with people you trust and leave if the host does not address abuse.</p>
    <h2 className="text-xl font-semibold">Hosting and backups</h2>
    <p>The deployment operator controls database access, backup retention and hosting logs. Backups can outlive room expiry. Before opening the game to the public, the operator must publish a support/contact channel and configure a backup deletion schedule. Hosting providers may retain connection metadata under their policies.</p>
  </article>
);
