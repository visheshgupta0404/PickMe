import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { useGame } from '../context/GameContext';

export const ChatSafetyControls = () => {
  const { suspects, myPlayerId, isHost, gameStatus, roomAction, hidePlayer, hiddenPlayerIds } = useGame();
  const [open, setOpen] = useState(false);
  const [playerId, setPlayerId] = useState('');
  const [reason, setReason] = useState('HARASSMENT');
  const [status, setStatus] = useState('');
  const [reports, setReports] = useState([]);
  const [busy, setBusy] = useState(false);
  const action = async (event, payload, message) => {
    setBusy(true);
    try { const result = await roomAction(event, payload); if (result.reports) setReports(result.reports); setStatus(message); }
    catch (error) { setStatus(error.message); }
    finally { setBusy(false); }
  };
  const dialogRef = useDialogFocus(open, () => setOpen(false), busy);
  const name = id => suspects.find(p => p.id === id)?.name || 'Former participant';
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="text-xs px-2 py-1 rounded border border-slate-400/30">Chat safety</button>
      {open && createPortal(<div ref={dialogRef} role="dialog" aria-modal="true" aria-label="Chat safety" onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }} className="fixed right-4 bottom-4 z-50 w-64 max-h-[80dvh] overflow-y-auto max-w-[80vw] rounded-xl shadow-xl p-3 border border-slate-500 dark:bg-slate-950 bg-white space-y-3 text-xs dark:text-slate-100 text-slate-900">
        <label className="block">Participant<select aria-label="Participant" value={playerId} onChange={e => setPlayerId(e.target.value)} className="block w-full mt-1 p-2 rounded dark:bg-slate-800 bg-slate-100"><option value="">Choose a participant</option>{suspects.filter(p => p.id !== myPlayerId && !p.isOpenSlot && !p.isReserved).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        <button type="button" disabled={!playerId} onClick={() => hidePlayer(playerId)} className="underline disabled:opacity-40">{hiddenPlayerIds.includes(playerId) ? 'Show messages again' : 'Hide messages on my screen'}</button>
        <label className="block">Report reason<select value={reason} onChange={e => setReason(e.target.value)} className="block w-full mt-1 p-2 rounded dark:bg-slate-800 bg-slate-100">{['HARASSMENT', 'SPAM', 'INAPPROPRIATE', 'OTHER'].map(value => <option key={value}>{value}</option>)}</select></label>
        <button type="button" disabled={!playerId || busy} onClick={() => action('chat:report', { playerId, reason }, 'Report saved for the room host.')} className="underline disabled:opacity-40">Report to host</button>
        {isHost && <>{gameStatus === 'LOBBY' && <button type="button" disabled={!playerId || busy} onClick={() => action('room:remove_player', { playerId }, 'Participant removed.')} className="block text-rose-500 disabled:opacity-40">Remove player</button>}<button type="button" disabled={busy} onClick={() => action('room:reports', {}, 'Reports loaded.')} className="block underline">Review room reports</button><ul className="max-h-32 overflow-y-auto space-y-2">{reports.map(r => <li key={r.id}>{name(r.playerId)}: {r.reason}</li>)}</ul></>}
        {status && <p role="status">{status}</p>}
        <button type="button" onClick={() => setOpen(false)} className="block underline">Close</button>
      </div>, document.body)}
    </div>
  );
};
