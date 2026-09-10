import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LobbySetup } from '../components/LobbySetup';
import { useGame } from '../context/GameContext';

export const LobbyPage = () => {
  const { gameStatus } = useGame();
  const navigate = useNavigate();

  // If game is launched, navigate to chamber
  React.useEffect(() => {
    if (gameStatus === 'IN_PROGRESS') {
      navigate('/chamber');
    }
  }, [gameStatus, navigate]);

  return (
    <div className="w-full">
      <LobbySetup />
    </div>
  );
};
