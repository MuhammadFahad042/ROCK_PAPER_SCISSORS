const menuRadios = document.querySelectorAll('input[name="menu-mode"]');
const playRadios = document.querySelectorAll('input[name="play-mode"]');
const player1Buttons = document.querySelectorAll('#player1-choices .choice');
const player2Buttons = document.querySelectorAll('#player2-choices .choice');
const player1ScoreEl = document.getElementById('player1-score');
const player2ScoreEl = document.getElementById('player2-score');
const tiesScoreEl = document.getElementById('ties-score');
const player1ChoiceEl = document.getElementById('player1-choice');
const player2ChoiceEl = document.getElementById('player2-choice');
const roundTextEl = document.getElementById('round-text');
const dynamicSnippetEl = document.getElementById('dynamic-snippet');
const player2Label = document.getElementById('player2-label');
const resetBtn = document.getElementById('reset-btn');
const changeModeBtn = document.getElementById('change-mode-btn');
const startBtn = document.getElementById('start-btn');
const menuPanel = document.getElementById('menu-panel');
const gameShell = document.getElementById('game-shell');
const player2Column = document.getElementById('player2-column');

let gameMode = 'cpu';
let player1Choice = null;
let player2Choice = null;
let gameStarted = false;
let scores = {
  player1: 0,
  player2: 0,
  ties: 0,
};

const choices = ['rock', 'paper', 'scissors'];
const choiceLabels = {
  rock: 'Rock',
  paper: 'Paper',
  scissors: 'Scissors',
};

const snippets = {
  ready: [
    'Ready to battle?',
    'Pick a move and let the game begin.',
    'A perfect match is just one choice away.',
  ],
  cpu: [
    'The computer is thinking...',
    'Can you outsmart the machine?',
    'Time to show the CPU what you’ve got.',
  ],
  player: [
    'Player 2 is waiting for their turn.',
    'Teamwork or rivalry? Both are welcome.',
    'Two players, twice the tension.',
  ],
  win: [
    'Nice move!',
    'That was a strong play.',
    'Victory looks good on you.',
  ],
  lose: [
    'A tactical defeat, next round is yours.',
    'Ouch! Learn and strike back.',
    'The comeback begins now.',
  ],
  tie: [
    'Tie game! So close.',
    'Nobody wins this one, try again.',
    'Equal power, equal respect.',
  ],
};

function getRandomSnippet(category) {
  const list = snippets[category] || snippets.ready;
  return list[Math.floor(Math.random() * list.length)];
}

function setSnippet(category) {
  dynamicSnippetEl.textContent = getRandomSnippet(category);
}

function updateDisplay() {
  player1ScoreEl.textContent = scores.player1;
  player2ScoreEl.textContent = scores.player2;
  tiesScoreEl.textContent = scores.ties;
  player1ChoiceEl.textContent = player1Choice ? choiceLabels[player1Choice] : '-';
  player2ChoiceEl.textContent = player2Choice ? choiceLabels[player2Choice] : '-';
}

function syncModeRadios(mode) {
  menuRadios.forEach(radio => {
    radio.checked = radio.value === mode;
  });
  playRadios.forEach(radio => {
    radio.checked = radio.value === mode;
  });
}

function getSelectedMenuMode() {
  const selected = Array.from(menuRadios).find(radio => radio.checked);
  return selected ? selected.value : 'cpu';
}

function setMode(mode) {
  gameMode = mode;
  syncModeRadios(mode);
  player2Label.textContent = mode === 'cpu' ? 'Computer chose:' : 'Player 2 chose:';

  if (mode === 'cpu') {
    player2Column.classList.add('disabled');
    player2Buttons.forEach(button => (button.disabled = true));
  } else {
    player2Column.classList.remove('disabled');
    player2Buttons.forEach(button => (button.disabled = false));
  }

  resetRound();
  setSnippet(mode === 'cpu' ? 'cpu' : 'player');
}

function showGame() {
  menuPanel.classList.add('hidden');
  gameShell.classList.remove('hidden');
  gameStarted = true;
  setSnippet('ready');
}

function showMenu() {
  gameShell.classList.add('hidden');
  menuPanel.classList.remove('hidden');
  gameStarted = false;
}

function resetRound() {
  player1Choice = null;
  player2Choice = null;
  roundTextEl.textContent = 'Select a choice to start.';
  updateDisplay();
}

function resetScores() {
  scores.player1 = 0;
  scores.player2 = 0;
  scores.ties = 0;
  resetRound();
  setSnippet('ready');
}

function getRandomChoice() {
  return choices[Math.floor(Math.random() * choices.length)];
}

function determineWinner(choice1, choice2) {
  if (choice1 === choice2) {
    return 'tie';
  }

  const winsAgainst = {
    rock: 'scissors',
    paper: 'rock',
    scissors: 'paper',
  };

  return winsAgainst[choice1] === choice2 ? 'player1' : 'player2';
}

function renderRoundResult(result) {
  if (result === 'tie') {
    scores.ties += 1;
    roundTextEl.textContent = `It’s a tie! Both chose ${choiceLabels[player1Choice]}.`;
    setSnippet('tie');
  } else if (result === 'player1') {
    scores.player1 += 1;
    roundTextEl.textContent = `Player 1 wins! ${choiceLabels[player1Choice]} beats ${choiceLabels[player2Choice]}.`;
    setSnippet('win');
  } else {
    scores.player2 += 1;
    roundTextEl.textContent = `${gameMode === 'cpu' ? 'Computer' : 'Player 2'} wins! ${choiceLabels[player2Choice]} beats ${choiceLabels[player1Choice]}.`;
    setSnippet('lose');
  }

  updateDisplay();
}

function playRound(selectedChoice, player) {
  if (!gameStarted) {
    setSnippet('ready');
    return;
  }

  if (player === 'player1') {
    player1Choice = selectedChoice;
    if (gameMode === 'cpu') {
      player2Choice = getRandomChoice();
      roundTextEl.textContent = 'Computer is choosing...';
      setSnippet('cpu');
      const result = determineWinner(player1Choice, player2Choice);
      renderRoundResult(result);
    } else {
      roundTextEl.textContent = 'Player 1 has chosen. Player 2, make your move.';
      setSnippet('player');
      updateDisplay();
    }
  } else {
    player2Choice = selectedChoice;
    if (!player1Choice) {
      roundTextEl.textContent = 'Player 2 moved first. Player 1 should choose first.';
      setSnippet('player');
      return;
    }
    const result = determineWinner(player1Choice, player2Choice);
    renderRoundResult(result);
  }
}

player1Buttons.forEach(button => {
  button.addEventListener('click', () => playRound(button.dataset.choice, 'player1'));
});

player2Buttons.forEach(button => {
  button.addEventListener('click', () => playRound(button.dataset.choice, 'player2'));
});

playRadios.forEach(radio => {
  radio.addEventListener('change', () => {
    if (radio.checked) {
      setMode(radio.value);
    }
  });
});

startBtn.addEventListener('click', () => {
  const selectedMode = getSelectedMenuMode();
  setMode(selectedMode);
  showGame();
});

changeModeBtn.addEventListener('click', showMenu);
resetBtn.addEventListener('click', resetScores);

setMode(gameMode);
updateDisplay();
