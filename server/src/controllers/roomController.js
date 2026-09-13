import * as GameEngine from '../services/gameEngine.js';

export const handleCreateRoom = (req, res) => {
  try {
    const { roomId, hostName, hostTitle, hostAvatarId, mode, difficulty, teamSize, passcode, customTeammates } = req.body;
    const roomState = GameEngine.createRoom({
      roomId,
      hostName,
      hostTitle,
      hostAvatarId,
      mode,
      difficulty,
      teamSize,
      passcode,
      customTeammates
    });
    return res.status(201).json({ success: true, room: roomState });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

export const handleJoinRoom = (req, res) => {
  try {
    const { roomId, passcode, playerName, playerAvatarId } = req.body;
    // Use joinRoomSlot for consistent player registration
    const { room: roomState } = GameEngine.joinRoomSlot(roomId, {
      name: playerName,
      avatarId: playerAvatarId,
      passcode,
    });
    return res.status(200).json({ success: true, room: roomState });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

export const handleGetRoomState = (req, res) => {
  try {
    const { id } = req.params;
    const roomState = GameEngine.getRoom(id);
    if (!roomState) {
      return res.status(404).json({ success: false, error: 'Chamber not found.' });
    }
    return res.status(200).json({ success: true, room: roomState });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

export const handleNextRound = (req, res) => {
  try {
    const { id } = req.params;
    const roomState = GameEngine.advanceNextRound(id);
    if (!roomState) {
      return res.status(404).json({ success: false, error: 'Chamber not found or already closed.' });
    }
    return res.status(200).json({ success: true, room: roomState });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

export const handlePostMessage = (req, res) => {
  try {
    const { id } = req.params;
    const { senderId, senderName, avatarId, content } = req.body;
    const roomState = GameEngine.postRoomMessage(id, { senderId, senderName, avatarId, content });
    if (!roomState) {
      return res.status(404).json({ success: false, error: 'Chamber not found or already closed.' });
    }
    return res.status(200).json({ success: true, room: roomState });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

export const handlePick = (req, res) => {
  try {
    const { id } = req.params;
    const { suspectId } = req.body;
    const roomState = GameEngine.executeRoomPick(id, { suspectId });
    if (!roomState) {
      return res.status(404).json({ success: false, error: 'Chamber not found or already closed.' });
    }
    return res.status(200).json({ success: true, room: roomState });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};
