'use strict';
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const Database = require('better-sqlite3');
const path = require('path');
const { generateScenario, ROUND_STRUCTURE, extractFacts, calcScore, checkHiddenGoal } = require('./scenarios');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
app.use(express.json());

const db = new Database(path.join(__dirname, 'nego.db'));
db.exec(`CREATE TABLE IF NOT EXISTS games(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  room_id TEXT, scenario_id TEXT, scenario_title TEXT,
  deal_made INTEGER, final_price REAL, currency TEXT,
  exporter_name TEXT, importer_name TEXT,
  exporter_score INTEGER, importer_score INTEGER,
  exporter_zopa INTEGER, importer_zopa INTEGER,
  exporter_grade TEXT, importer_grade TEXT,
  zopa_width REAL, rounds_played INTEGER,
  created_at INTEGER DEFAULT(strftime('%s','now'))
);`);

const rooms = new Map();

function makeRoom(id) {
  const sc = generateScenario();
  return {
    id, scenario: sc, rounds: ROUND_STRUCTURE,
    players: { exporter: null, importer: null },
    state: {
      roundIndex: 0,
      closedMsgs: {},      // roundN → { exporter, importer }
      readyVotes: {},      // roundN → Set of roles that clicked Ready
      dealVotes: {},       // roundN → { exporter: 0-100, importer: 0-100 }
      emotions: {},        // { exporter: 'good'|'neutral'|'bad', importer: ... }
      facts: [],
      agreedTerms: {},
      finalPrice: null,
      dealMade: null,
      closedAtRound: null,
      gameOver: false,
      exporterMeta: { hiddenGoalMet: false },
      importerMeta: { hiddenGoalMet: false },
    },
    timers: {},
    chat: [],
    status: 'waiting',
  };
}

function sys(room, id, text) {
  const m = { from: 'Система', text, sys: true, ts: Date.now() };
  room.chat.push(m);
  io.to(id).emit('s:chat', m);
}

function plist(room) {
  return {
    exporter: room.players.exporter ? { name: room.players.exporter.name, ready: room.players.exporter.ready } : null,
    importer: room.players.importer ? { name: room.players.importer.name, ready: room.players.importer.ready } : null,
  };
}

function pubSc(sc) {
  return {
    id: sc.id, icon: sc.icon, title: sc.title,
    goods: sc.goods, unit: sc.unit, hsCode: sc.hsCode,
    currency: sc.currency, baseQty: sc.baseQty, basePrice: sc.basePrice,
    exporterCountry: sc.exporterCountry, importerCountry: sc.importerCountry,
    context: sc.context, refs: sc.refs,
  };
}

// ── SOCKET.IO ─────────────────────────────────────────────────────────────────
io.on('connection', sock => {

  sock.on('room:create', ({ playerName }) => {
    if (!playerName?.trim()) { sock.emit('s:err', { msg: 'Введите имя' }); return; }
    const id = Math.random().toString(36).slice(2, 8).toUpperCase();
    const room = makeRoom(id);
    room.players.exporter = { socketId: sock.id, name: playerName.trim(), ready: false };
    rooms.set(id, room);
    sock.join(id);
    sock.data = { roomId: id, role: 'exporter', name: playerName.trim() };
    sock.emit('s:created', {
      roomId: id, role: 'exporter',
      scenario: pubSc(room.scenario),
      mySecret: room.scenario.exporterSecret,
      players: plist(room), totalRounds: room.rounds.length,
    });
  });

  sock.on('room:join', ({ roomId, playerName }) => {
    const id = (roomId || '').toUpperCase().trim();
    if (!rooms.has(id)) { sock.emit('s:err', { msg: 'Комната не найдена' }); return; }
    if (!playerName?.trim()) { sock.emit('s:err', { msg: 'Введите имя' }); return; }
    const room = rooms.get(id);
    if (room.status !== 'waiting') { sock.emit('s:err', { msg: 'Игра уже началась' }); return; }
    if (room.players.importer) { sock.emit('s:err', { msg: 'Место занято' }); return; }
    room.players.importer = { socketId: sock.id, name: playerName.trim(), ready: false };
    sock.join(id);
    sock.data = { roomId: id, role: 'importer', name: playerName.trim() };
    sock.emit('s:joined', {
      roomId: id, role: 'importer',
      scenario: pubSc(room.scenario),
      mySecret: room.scenario.importerSecret,
      players: plist(room), totalRounds: room.rounds.length,
    });
    io.to(id).emit('s:players', { players: plist(room) });
    sys(room, id, `${playerName.trim()} присоединился как Импортёр 📦`);
  });

  sock.on('room:ready', () => {
    const { roomId: id, role } = sock.data || {};
    if (!id || !rooms.has(id)) return;
    const room = rooms.get(id);
    if (room.players[role]) room.players[role].ready = true;
    io.to(id).emit('s:players', { players: plist(room) });
    if (room.players.exporter?.ready && room.players.importer?.ready && room.status === 'waiting') {
      room.status = 'briefing';
      io.to(id).emit('s:briefing', { scenario: pubSc(room.scenario), players: plist(room), totalRounds: room.rounds.length });
    }
  });

  sock.on('game:start', () => {
    const { roomId: id } = sock.data || {};
    if (!id || !rooms.has(id)) return;
    const room = rooms.get(id);
    if (room.status !== 'briefing') return;
    room.status = 'playing';
    sendRound(room, id);
  });

  // ── ЗАКРЫТЫЙ РАУНД: одновременная отправка позиций ──
  sock.on('game:message', ({ text }) => {
    const { roomId: id, role } = sock.data || {};
    if (!id || !rooms.has(id)) return;
    const room = rooms.get(id);
    if (room.status !== 'playing' || room.state.gameOver) return;
    const round = room.rounds[room.state.roundIndex];
    if (!round || round.type !== 'closed') return;
    const clean = String(text).trim().slice(0, 1500);
    if (!clean) return;
    if (!room.state.closedMsgs[round.n]) room.state.closedMsgs[round.n] = {};
    if (room.state.closedMsgs[round.n][role]) { sock.emit('s:err', { msg: 'Уже отправлено' }); return; }
    room.state.closedMsgs[round.n][role] = clean;
    io.to(id).emit('s:submitted', { role, roundN: round.n });
    sys(room, id, `${role === 'exporter' ? '🏭 Экспортёр' : '📦 Импортёр'} отправил позицию`);
    const msgs = room.state.closedMsgs[round.n];
    if (msgs.exporter && msgs.importer) resolveClosedRound(room, id, round, msgs);
  });

  // ── ОТКРЫТЫЙ РАУНД: кнопка «Готов к следующему» ──
  // Нет «фиксации итогов» — чат И ЕСТЬ переговоры
  sock.on('game:ready-next', () => {
    const { roomId: id, role } = sock.data || {};
    if (!id || !rooms.has(id)) return;
    const room = rooms.get(id);
    if (room.status !== 'playing' || room.state.gameOver) return;
    const round = room.rounds[room.state.roundIndex];
    if (!round || round.type !== 'open') return;
    if (!room.state.readyVotes[round.n]) room.state.readyVotes[round.n] = new Set();
    room.state.readyVotes[round.n].add(role);
    io.to(id).emit('s:ready-vote', { role, roundN: round.n, count: room.state.readyVotes[round.n].size });
    sys(room, id, `${role === 'exporter' ? '🏭 Экспортёр' : '📦 Импортёр'} готов к следующему раунду`);
    if (room.state.readyVotes[round.n].size >= 2) resolveOpenRound(room, id, round);
  });

  // ── ВЕРОЯТНОСТЬ СДЕЛКИ (закрытая) ──
  sock.on('game:vote', ({ value, roundN }) => {
    const { roomId: id, role } = sock.data || {};
    if (!id || !rooms.has(id)) return;
    const room = rooms.get(id);
    const rn = roundN || room.state.roundIndex + 1;
    if (!room.state.dealVotes[rn]) room.state.dealVotes[rn] = {};
    room.state.dealVotes[rn][role] = Math.max(0, Math.min(100, parseInt(value) || 0));
    // Голоса НЕ транслируются в реальном времени — только в разборе полётов
    sock.emit('s:vote-ack', { roundN: rn, value: room.state.dealVotes[rn][role] });
  });

  // ── ЭМОЦИИ (открытые — видны обоим) ──
  sock.on('game:emotion', ({ emotion }) => {
    const { roomId: id, role } = sock.data || {};
    if (!id || !rooms.has(id)) return;
    if (!['good', 'neutral', 'bad'].includes(emotion)) return;
    rooms.get(id).state.emotions[role] = emotion;
    io.to(id).emit('s:emotions', { emotions: rooms.get(id).state.emotions });
  });

  // ── СОГЛАСОВАННЫЕ УСЛОВИЯ (обновление из чата) ──
  sock.on('game:agree', ({ terms }) => {
    const { roomId: id } = sock.data || {};
    if (!id || !rooms.has(id)) return;
    Object.assign(rooms.get(id).state.agreedTerms, terms);
    io.to(id).emit('s:terms-update', { agreedTerms: rooms.get(id).state.agreedTerms });
  });

  // ── ДОКУМЕНТЫ ──
  sock.on('game:doc', ({ type, data }) => {
    const { roomId: id, name } = sock.data || {};
    if (!id || !rooms.has(id)) return;
    const room = rooms.get(id);
    if (!room.state.agreedTerms.docs) room.state.agreedTerms.docs = {};
    room.state.agreedTerms.docs[type] = { ...data, savedBy: name };
    io.to(id).emit('s:doc-saved', { type, by: name });
  });

  // ── ЧАТ ──
  sock.on('chat:send', ({ text }) => {
    const { roomId: id, name, role } = sock.data || {};
    if (!id) return;
    const msg = { from: name, role, roleLabel: role === 'exporter' ? '🏭 Экспортёр' : '📦 Импортёр',
      text: String(text).slice(0, 600), ts: Date.now() };
    rooms.get(id)?.chat.push(msg);
    io.to(id).emit('s:chat', msg);
  });

  sock.on('disconnect', () => {
    const { roomId: id, name, role } = sock.data || {};
    if (!id || !rooms.has(id)) return;
    sys(rooms.get(id), id, `${name} (${role === 'exporter' ? 'Экспортёр' : 'Импортёр'}) отключился`);
  });
});

// ── ЛОГИКА РАУНДОВ ────────────────────────────────────────────────────────────

function sendRound(room, id) {
  const ri = room.state.roundIndex;
  const round = room.rounds[ri];
  if (!round) return;

  if (room.timers[round.n]) clearTimeout(room.timers[round.n]);
  room.timers[round.n] = setTimeout(() => timerExpired(room, id, round), round.timerSec * 1000);
  io.to(id).emit('s:timer', { roundN: round.n, seconds: round.timerSec, startedAt: Date.now() });

  const base = {
    roundIndex: ri, totalRounds: room.rounds.length,
    round: {
      n: round.n, type: round.type, title: round.title, topic: round.topic,
      timerSec: round.timerSec, isFinal: !!round.isFinal,
      isDocRound: !!round.isDocRound, mayHaveEvent: !!round.mayHaveEvent,
    },
    agreedTerms: room.state.agreedTerms,
    emotions: room.state.emotions,
    recentFacts: room.state.facts.slice(-2),
  };

  ['exporter', 'importer'].forEach(role => {
    const p = room.players[role];
    if (!p) return;
    const instr = role === 'exporter' ? round.instrE : round.instrI;
    const mySecret = role === 'exporter' ? room.scenario.exporterSecret : room.scenario.importerSecret;
    // Событие показываем только в раунде с mayHaveEvent
    const myEvent = round.mayHaveEvent
      ? (role === 'exporter' ? room.scenario.exporterEvent : room.scenario.importerEvent)
      : null;
    io.to(p.socketId).emit('s:round', {
      ...base, myRole: role, instruction: instr, mySecret, myEvent,
    });
  });
}

function timerExpired(room, id, round) {
  if (room.state.gameOver) return;
  if (room.rounds[room.state.roundIndex]?.n !== round.n) return;
  sys(room, id, `⏱️ Время раунда ${round.n} истекло`);

  if (round.type === 'closed') {
    const msgs = room.state.closedMsgs[round.n] || {};
    if (!msgs.exporter) msgs.exporter = '(не отправлено — время истекло)';
    if (!msgs.importer) msgs.importer = '(не отправлено — время истекло)';
    resolveClosedRound(room, id, round, msgs);
  } else {
    resolveOpenRound(room, id, round);
  }
}

function resolveClosedRound(room, id, round, msgs) {
  if (room.timers[round.n]) clearTimeout(room.timers[round.n]);

  const facts = extractFacts(msgs.exporter, msgs.importer, room.scenario);
  if (facts.ePrice || facts.iPrice) {
    room.state.finalPrice = facts.ePrice && facts.iPrice
      ? Math.round((facts.ePrice + facts.iPrice) / 2)
      : facts.ePrice || facts.iPrice;
  }
  room.state.facts.push({ roundN: round.n, type: 'closed', ...facts });

  io.to(id).emit('s:round-result', {
    roundN: round.n, type: 'closed',
    exporterMsg: msgs.exporter, importerMsg: msgs.importer,
    facts: facts.facts, isFinal: !!round.isFinal,
    dealMade: facts.dealMade, dealFailed: facts.dealFailed,
  });

  if (round.isFinal) { endGame(room, id, facts); return; }
  advanceRound(room, id);
}

function resolveOpenRound(room, id, round) {
  if (room.timers[round.n]) clearTimeout(room.timers[round.n]);

  // Анализируем последние сообщения чата этого раунда
  const recentChat = room.chat.filter(m => !m.sys).slice(-20);
  const eChat = recentChat.filter(m => m.role === 'exporter').map(m => m.text).join(' ');
  const iChat = recentChat.filter(m => m.role === 'importer').map(m => m.text).join(' ');
  const facts = extractFacts(eChat, iChat, room.scenario);
  if (facts.ePrice || facts.iPrice) {
    room.state.finalPrice = facts.ePrice && facts.iPrice
      ? Math.round((facts.ePrice + facts.iPrice) / 2)
      : facts.ePrice || facts.iPrice;
  }
  room.state.facts.push({ roundN: round.n, type: 'open', ...facts });

  io.to(id).emit('s:round-result', {
    roundN: round.n, type: 'open',
    facts: facts.facts, isFinal: false, dealMade: false, dealFailed: false,
  });

  advanceRound(room, id);
}

function advanceRound(room, id) {
  room.state.roundIndex += 1;
  if (room.state.roundIndex >= room.rounds.length) {
    endGame(room, id, { dealMade: false, dealFailed: true }); return;
  }
  setTimeout(() => sendRound(room, id), 350);
}

function endGame(room, id, result) {
  room.status = 'done';
  room.state.gameOver = true;
  room.state.dealMade = result.dealMade || false;
  if (result.dealMade) room.state.closedAtRound = room.state.roundIndex + 1;

  const sc = room.scenario;
  room.state.exporterMeta.hiddenGoalMet = checkHiddenGoal('exporter', sc, room.state.agreedTerms);
  room.state.importerMeta.hiddenGoalMet = checkHiddenGoal('importer', sc, room.state.agreedTerms);

  const eScore = calcScore(room.state, sc, 'exporter');
  const iScore = calcScore(room.state, sc, 'importer');

  try {
    db.prepare(`INSERT INTO games(room_id,scenario_id,scenario_title,deal_made,final_price,currency,
      exporter_name,importer_name,exporter_score,importer_score,exporter_zopa,importer_zopa,
      exporter_grade,importer_grade,zopa_width,rounds_played)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
      .run(id, sc.templateId, sc.title, result.dealMade ? 1 : 0,
        eScore.finalPrice, sc.currency,
        room.players.exporter?.name, room.players.importer?.name,
        eScore.total, iScore.total,
        eScore.zopaShare, iScore.zopaShare,
        eScore.grade, iScore.grade,
        eScore.zopaWidth, room.state.facts.length);
  } catch (e) { console.error('DB:', e.message); }

  const zopaMin = sc.exporterSecret.minPrice;
  const zopaMax = sc.importerSecret.maxPrice;

  ['exporter', 'importer'].forEach(role => {
    const p = room.players[role];
    if (!p) return;
    const myScore = role === 'exporter' ? eScore : iScore;
    const oppScore = role === 'exporter' ? iScore : eScore;
    const mySec = role === 'exporter' ? sc.exporterSecret : sc.importerSecret;
    const oppSec = role === 'exporter' ? sc.importerSecret : sc.exporterSecret;
    const myGoalMet = role === 'exporter' ? room.state.exporterMeta.hiddenGoalMet : room.state.importerMeta.hiddenGoalMet;

    io.to(p.socketId).emit('s:game-over', {
      dealMade: result.dealMade, dealFailed: !result.dealMade,
      finalPrice: eScore.finalPrice, quantity: sc.baseQty, currency: sc.currency, unit: sc.unit,
      totalValue: eScore.finalPrice * sc.baseQty,
      myRole: role, myScore, oppScore,
      myHiddenGoal: { desc: mySec.hiddenGoal, met: myGoalMet },
      opponentSecret: {
        batnaPrice: oppSec.batnaPrice || oppSec.minPrice,
        batnaDesc: oppSec.batnaDesc,
        hiddenGoal: oppSec.hiddenGoal,
        hiddenGoalMet: role === 'exporter' ? room.state.importerMeta.hiddenGoalMet : room.state.exporterMeta.hiddenGoalMet,
        // Раскрываем реальный min/max оппонента
        limitPrice: role === 'exporter' ? oppSec.maxPrice : oppSec.minPrice,
        limitLabel: role === 'exporter' ? 'Максимальная цена импортёра' : 'Минимальная цена экспортёра',
      },
      zopaMin, zopaMax,
      zopaExists: zopaMax >= zopaMin,
      zopaWidth: Math.max(0, zopaMax - zopaMin),
      allFacts: room.state.facts,
      allVotes: room.state.dealVotes, // раскрываем ползунки только в разборе
      scenarioTitle: sc.title,
    });
  });
}

// ── REST ──────────────────────────────────────────────────────────────────────
app.get('/api/leaderboard', (_, res) => {
  try {
    res.json(db.prepare(`SELECT exporter_name, importer_name, scenario_title, deal_made,
      final_price, currency, exporter_score, importer_score, exporter_zopa, importer_zopa,
      exporter_grade, importer_grade, zopa_width, rounds_played, created_at
      FROM games ORDER BY created_at DESC LIMIT 50`).all());
  } catch { res.json([]); }
});

app.get('/api/leaderboard/top', (_, res) => {
  try {
    res.json(db.prepare(`
      SELECT player_name, role, score, zopa_pct, grade, scenario_title, created_at FROM (
        SELECT exporter_name player_name, 'exporter' role, exporter_score score,
          exporter_zopa zopa_pct, exporter_grade grade, scenario_title, created_at
          FROM games WHERE deal_made=1
        UNION ALL
        SELECT importer_name, 'importer', importer_score, importer_zopa, importer_grade,
          scenario_title, created_at FROM games WHERE deal_made=1
      ) ORDER BY score DESC LIMIT 20`).all());
  } catch { res.json([]); }
});

app.get('/', (_, res) => res.sendFile(path.join(__dirname, 'index.html')));

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`✅ ВЭД-Переговоры → http://localhost:${PORT}`));
