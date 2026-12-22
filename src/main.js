import './style.css';

// --- ESTADO DO JOGO ---
const game = {
  pLP: 8000,
  oLP: 8000,
  phase: 'main', // 'main' ou 'battle'
  turn: 'player', // 'player' ou 'opponent'
  gameOver: false,
  selectedCard: null, // Carta da mão selecionada
  attacker: null, // Monstro atacando no campo
  pHand: [],
  oHand: [],
  pField: [],
  oField: []
};

// Cartas locais (Mock) para evitar erro de CORS
const allCards = [
  { name: "Dragão Branco", atk: 3000, card_images: [{ image_url_small: "https://images.ygoprodeck.com/images/cards_small/89631139.jpg" }] },
  { name: "Mago Negro", atk: 2500, card_images: [{ image_url_small: "https://images.ygoprodeck.com/images/cards_small/46986414.jpg" }] },
  { name: "Dragão Negro", atk: 2400, card_images: [{ image_url_small: "https://images.ygoprodeck.com/images/cards_small/74677422.jpg" }] },
  { name: "Gaia Campeão", atk: 2300, card_images: [{ image_url_small: "https://images.ygoprodeck.com/images/cards_small/6368038.jpg" }] },
  { name: "Caveira Invocada", atk: 2500, card_images: [{ image_url_small: "https://images.ygoprodeck.com/images/cards_small/70781052.jpg" }] },
  { name: "Celtic Guardian", atk: 1400, card_images: [{ image_url_small: "https://images.ygoprodeck.com/images/cards_small/91152256.jpg" }] },
  { name: "Kuriboh", atk: 300, card_images: [{ image_url_small: "https://images.ygoprodeck.com/images/cards_small/40640057.jpg" }] },
  { name: "Mamute Ancião", atk: 1800, card_images: [{ image_url_small: "https://images.ygoprodeck.com/images/cards_small/96703224.jpg" }] }
];

// --- ELEMENTOS DO DOM ---
const pHandEl = document.getElementById('player-hand');
const oHandEl = document.getElementById('opponent-hand');
const pFieldEl = document.getElementById('player-monsters');
const oFieldEl = document.getElementById('opponent-monsters');
const msgEl = document.getElementById('message');
const pLPEl = document.getElementById('player-lp');
const oLPEl = document.getElementById('opponent-lp');
const btnPhase = document.getElementById('btn-phase');
const btnEndTurn = document.getElementById('btn-end-turn');

// --- INICIALIZAÇÃO ---
function init() {
  let deck = [...allCards, ...allCards]; // Duplica para ter cartas suficientes
  deck.sort(() => Math.random() - 0.5);
  
  game.pHand = deck.splice(0, 5);
  game.oHand = deck.splice(0, 5);
  
  updateUI();
  msgEl.textContent = "Sua vez. Invocação de Monstros.";
}

// --- RENDERIZAÇÃO ---
function updateUI() {
  // Atualiza LPs
  pLPEl.textContent = `Você: ${game.pLP} LP`;
  oLPEl.textContent = `Oponente: ${game.oLP} LP`;

  // Renderiza Mão do Jogador
  pHandEl.innerHTML = '';
  game.pHand.forEach((card, index) => {
    const el = createCardElement(card, 'hand');
    el.onclick = () => selectHandCard(index);
    pHandEl.appendChild(el);
  });

  // Renderiza Campo do Jogador (Máx 3)
  pFieldEl.innerHTML = '';
  game.pField.forEach((card, index) => {
    const slot = document.createElement('div');
    slot.className = 'slot';
    const el = createCardElement(card, 'field');
    el.onclick = (e) => { e.stopPropagation(); selectFieldCard(index); };
    slot.appendChild(el);
    pFieldEl.appendChild(slot);
  });

  // Renderiza Campo do Oponente
  oFieldEl.innerHTML = '';
  game.oField.forEach((card, index) => {
    const slot = document.createElement('div');
    slot.className = 'slot';
    const el = createCardElement(card, 'field');
    el.onclick = (e) => { e.stopPropagation(); attackOpponent(index); };
    slot.appendChild(el);
    oFieldEl.appendChild(slot);
  });

  // Renderiza Mão do Oponente (Virada para baixo)
  oHandEl.innerHTML = '';
  game.oHand.forEach(() => {
    const el = document.createElement('div');
    el.className = 'card face-down';
    oHandEl.appendChild(el);
  });
}

function createCardElement(card, location) {
  const el = document.createElement('div');
  el.className = 'card';
  
  // Se for carta do campo ou da mão do jogador, mostra a imagem
  el.innerHTML = `
    <img src="${card.card_images[0].image_url_small}" alt="${card.name}">
    <div class="card-info">
      <span>${card.name}</span>
      <span style="color: #ff4c4c;">ATK: ${card.atk}</span>
    </div>
  `;
  return el;
}

// --- AÇÕES DO JOGADOR ---

function selectHandCard(index) {
  if (game.turn !== 'player' || game.phase !== 'main' || game.gameOver) return;
  if (game.pField.length >= 3) {
    msgEl.textContent = "Campo cheio! (Máximo 3 monstros)";
    return;
  }

  // Remove seleção anterior
  document.querySelectorAll('.card').forEach(c => c.classList.remove('selected'));
  
  // Invoca o monstro direto
  const card = game.pHand.splice(index, 1)[0];
  game.pField.push(card);
  msgEl.textContent = `Você invocou ${card.name}!`;
  updateUI();
}

function selectFieldCard(index) {
  if (game.turn !== 'player' || game.phase !== 'battle' || game.gameOver) return;
  
  document.querySelectorAll('.card').forEach(c => c.classList.remove('selected'));
  
  const cardEl = pFieldEl.children[index].querySelector('.card');
  cardEl.classList.add('selected');
  game.attacker = index;
  msgEl.textContent = `Selecionado: ${game.pField[index].name}. Clique no monstro do oponente para atacar!`;
}

function attackOpponent(defenderIndex) {
  if (game.turn !== 'player' || game.phase !== 'battle' || game.attacker === null || game.gameOver) return;

  const attackerCard = game.pField[game.attacker];
  const defenderCard = game.oField[defenderIndex];

  const atkEl = pFieldEl.children[game.attacker].querySelector('.card');
  atkEl.classList.add('attacking-player');

  msgEl.textContent = `${attackerCard.name} (${attackerCard.atk}) ataca ${defenderCard.name} (${defenderCard.atk})!`;

  setTimeout(() => {
    if (attackerCard.atk > defenderCard.atk) {
      // Atacante vence
      const dmg = attackerCard.atk - defenderCard.atk;
      game.oLP -= dmg;
      game.oField.splice(defenderIndex, 1); // Defensor morre
      msgEl.textContent = `Você destruiu ${defenderCard.name} e causou ${dmg} de dano!`;
    } else if (attackerCard.atk < defenderCard.atk) {
      // Defensor vence
      const dmg = defenderCard.atk - attackerCard.atk;
      game.pLP -= dmg;
      game.pField.splice(game.attacker, 1); // Atacante morre
      msgEl.textContent = `Seu monstro foi destruído e você levou ${dmg} de dano!`;
    } else {
      // Empate
      game.oField.splice(defenderIndex, 1);
      game.pField.splice(game.attacker, 1);
      msgEl.textContent = `Empate! Ambos os monstros foram destruídos.`;
    }

    game.attacker = null;
    updateUI();
    checkWin();

  }, 500); // Espera a animação
}

// --- CONTROLE DE FASES E TURNO ---

btnPhase.addEventListener('click', () => {
  if (game.turn !== 'player') return;

  if (game.phase === 'main') {
    game.phase = 'battle';
    btnPhase.textContent = "Fase Principal 2";
    btnPhase.disabled = true; // Simplificando, vai direto pro fim do turno
    btnEndTurn.disabled = false;
    msgEl.textContent = "Fase de Batalha! Selecione um monstro seu e clique no inimigo.";
  }
});

btnEndTurn.addEventListener('click', () => {
  if (game.turn !== 'player') return;
  endPlayerTurn();
});

function endPlayerTurn() {
  game.turn = 'opponent';
  game.phase = 'main';
  game.attacker = null;
  btnPhase.disabled = true;
  btnEndTurn.disabled = true;
  msgEl.textContent = "Turno do Oponente...";
  
  setTimeout(opponentTurn, 1500);
}

// --- INTELIGÊNCIA DO OPONENTE (SIMPLES) ---
function opponentTurn() {
  if (game.gameOver) return;

  // 1. Invocar monstros
  while (game.oField.length < 3 && game.oHand.length > 0) {
    const card = game.oHand.shift();
    game.oField.push(card);
  }
  updateUI();
  msgEl.textContent = "Oponente invocou monstros.";

  // 2. Fase de Batalha do Oponente
  setTimeout(() => {
    if (game.oField.length > 0 && game.pField.length > 0) {
      const attackerIndex = Math.floor(Math.random() * game.oField.length);
      const defenderIndex = Math.floor(Math.random() * game.pField.length);
      
      const attackerCard = game.oField[attackerIndex];
      const defenderCard = game.pField[defenderIndex];

      const atkEl = oFieldEl.children[attackerIndex].querySelector('.card');
      if (atkEl) atkEl.classList.add('attacking-opponent');

      msgEl.textContent = `Oponente ataca com ${attackerCard.name} (${attackerCard.atk})!`;

      setTimeout(() => {
        if (attackerCard.atk > defenderCard.atk) {
          const dmg = attackerCard.atk - defenderCard.atk;
          game.pLP -= dmg;
          game.pField.splice(defenderIndex, 1);
          msgEl.textContent = `Sua carta foi destruída. Você levou ${dmg} de dano!`;
        } else if (attackerCard.atk < defenderCard.atk) {
          const dmg = defenderCard.atk - attackerCard.atk;
          game.oLP -= dmg;
          game.oField.splice(attackerIndex, 1);
          msgEl.textContent = `Oponente perdeu a carta e levou ${dmg} de dano!`;
        } else {
          game.pField.splice(defenderIndex, 1);
          game.oField.splice(attackerIndex, 1);
          msgEl.textContent = `Empate! Ambos destruídos.`;
        }
        updateUI();
        checkWin();

        if (!game.gameOver) {
          setTimeout(startPlayerTurn, 1000);
        }
      }, 1000);
    } else {
      startPlayerTurn();
    }
  }, 1500);
}

function startPlayerTurn() {
  if (game.gameOver) return;
  game.turn = 'player';
  game.phase = 'main';
  
  // Compra uma carta
  if (allCards.length > 0) {
    const newCard = allCards[Math.floor(Math.random() * allCards.length)];
    if (game.pHand.length < 5) game.pHand.push(newCard);
  }

  btnPhase.textContent = "Ir para Fase de Batalha";
  btnPhase.disabled = false;
  btnEndTurn.disabled = true;
  
  msgEl.textContent = "Sua vez. Faça sua jogada.";
  updateUI();
}

// --- CONDIÇÃO DE VITÓRIA ---
function checkWin() {
  if (game.pLP <= 0) {
    game.pLP = 0;
    game.gameOver = true;
    msgEl.textContent = "💀 VOCÊ PERDEU O DUELO! 💀";
  } else if (game.oLP <= 0) {
    game.oLP = 0;
    game.gameOver = true;
    msgEl.textContent = "🎉 VOCÊ VENCEU O DUELO! 🎉";
  }
  updateUI();
}

// Inicia
init();
