import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import { io as client } from 'socket.io-client';
import { once } from 'node:events';
import { registerSocketHandlers } from '../src/socketHandlers.js';
import { findActiveRoom } from '../src/services/gameEngine.js';

test('actor answers new round questions without human chat, including a round change during a pending turn', { timeout: 35000 }, async () => {
  const old = process.env.ACTOR_REQUIRE_LLM;
  const oldUrl = process.env.ACTOR_API_URL;
  process.env.ACTOR_REQUIRE_LLM = 'false';
  delete process.env.ACTOR_API_URL;
  const http = createServer();
  const server = new Server(http);
  const stop = registerSocketHandlers(server);
  await new Promise(resolve => http.listen(0, '127.0.0.1', resolve));
  const sockets = [];
  const call = (socket, event, payload) => new Promise((resolve, reject) => socket.timeout(4000).emit(event, payload, (err,r) => err ? reject(err) : resolve(r)));
  try {
    for (let i=0;i<2;i++) { const socket=client(`http://127.0.0.1:${http.address().port}`, { reconnection:false }); sockets.push(socket); await once(socket,'connect'); }
    const [host,guest]=sockets;
    const created=await call(host,'room:create',{roomId:'ROUND-ACTOR-CHECK',teamSize:3});
    assert.equal(created.success,true);
    await call(guest,'room:join',{roomId:created.room.id,player:{name:'Guest'}});
    const botMessage=()=>new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{host.off('chat:message',receive);reject(new Error('No automatic actor answer'));},14000);
      const receive=message=>{if(!message.isSystem){clearTimeout(timer);host.off('chat:message',receive);resolve(message);}};
      host.on('chat:message',receive);
    });
    const reply=botMessage();
    assert.equal((await call(host,'game:start',{roomId:created.room.id})).success,true);
    const room=findActiveRoom(created.room.id);
    room.startingTimer=15;
    // The first turn is pending. Queue the next question and invalidate the old reply.
    room.roundEndsAt=Date.now()-1;
    const message=await reply;
    assert.equal(room.currentRound,2);
    assert.ok(message.content);
    assert.ok(message.content.split(/\s+/).length<=18);
    assert.equal(room.messages.filter(m=>!m.isSystem).length,1);
    const next=botMessage();
    room.roundEndsAt=Date.now()-1;
    assert.ok((await next).content);
    assert.equal(room.currentRound,3);
    assert.equal(room.messages.filter(m=>!m.isSystem).length,2);
  } finally {
    for(const socket of sockets)socket.disconnect();
    stop(); await new Promise(resolve=>server.close(resolve));
    if(old===undefined)delete process.env.ACTOR_REQUIRE_LLM;else process.env.ACTOR_REQUIRE_LLM=old;
    if(oldUrl===undefined)delete process.env.ACTOR_API_URL;else process.env.ACTOR_API_URL=oldUrl;
  }
});
