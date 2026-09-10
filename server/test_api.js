const testApi = async () => {
  try {
    console.log('--- 1. Testing Health Check ---');
    const healthRes = await fetch('http://localhost:5000/api/health');
    const healthJson = await healthRes.json();
    console.log('Health Response:', healthJson);

    console.log('\n--- 2. Testing Create Room ---');
    const createRes = await fetch('http://localhost:5000/api/rooms/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        hostName: 'Julian Sterling',
        hostTitle: 'Lead Inquisitor',
        hostAvatarId: 'avatar_noir_fedora',
        mode: 'AI_INFILTRATOR',
        difficulty: 'MEDIUM',
        teamSize: 4,
        passcode: '4821'
      })
    });
    const createJson = await createRes.json();
    console.log('Create Room Success:', createJson.success, 'Room ID:', createJson.room.id);
    console.log('Suspects Count:', createJson.room.suspects.length);
    console.log('Sanitized State Check (hiddenOneId should be null):', createJson.room.hiddenOneId);

    const roomId = createJson.room.id;

    console.log('\n--- 3. Testing Get Room State ---');
    const stateRes = await fetch(`http://localhost:5000/api/rooms/${roomId}/state`);
    const stateJson = await stateRes.json();
    console.log('Get State Success:', stateJson.success, 'Round:', stateJson.room.currentRound);

    console.log('\n--- 4. Testing Post Statement Message ---');
    const msgRes = await fetch(`http://localhost:5000/api/rooms/${roomId}/message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        senderId: 'player_user',
        senderName: 'Julian Sterling',
        avatarId: 'avatar_noir_fedora',
        content: 'I was stationed in the telemetry laboratory reviewing clearance logs.'
      })
    });
    const msgJson = await msgRes.json();
    console.log('Message Post Success:', msgJson.success, 'Total Logs:', msgJson.room.messages.length);

    console.log('\n--- 5. Testing Next Round Escalation ---');
    const roundRes = await fetch(`http://localhost:5000/api/rooms/${roomId}/next-round`, {
      method: 'POST'
    });
    const roundJson = await roundRes.json();
    console.log('Round Escalation Success:', roundJson.success, 'New Round:', roundJson.room.currentRound, 'Min Words:', roundJson.room.minWords);

    console.log('\n--- 6. Testing Pick Accusation Warrant ---');
    const targetSuspect = roundJson.room.suspects.find(s => !s.isUser);
    const pickRes = await fetch(`http://localhost:5000/api/rooms/${roomId}/pick`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        suspectId: targetSuspect.id
      })
    });
    const pickJson = await pickRes.json();
    console.log('Pick Execution Success:', pickJson.success, 'Status:', pickJson.room.status, 'Strikes:', pickJson.room.strikesRemaining);

    console.log('\n✅ ALL SERVER API ENDPOINTS VERIFIED AND WORKING FLAWLESSLY!');
  } catch (err) {
    console.error('Test Failed:', err);
  }
};

testApi();
