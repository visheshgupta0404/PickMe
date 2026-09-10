import express from 'express';
import {
  handleCreateRoom,
  handleJoinRoom,
  handleGetRoomState,
  handleNextRound,
  handlePostMessage,
  handlePick
} from '../controllers/roomController.js';

const router = express.Router();

router.post('/create', handleCreateRoom);
router.post('/join', handleJoinRoom);
router.get('/:id/state', handleGetRoomState);
router.post('/:id/next-round', handleNextRound);
router.post('/:id/message', handlePostMessage);
router.post('/:id/pick', handlePick);

export default router;
