document.addEventListener('DOMContentLoaded', () => {
  const loginScreen = document.getElementById('login-screen');
  const customizeScreen = document.getElementById('customize-screen');
  const gameScreen = document.getElementById('game-screen');
  const nicknameInput = document.getElementById('nickname-input');
  const joinBtn = document.getElementById('join-btn');
  const enterBtn = document.getElementById('enter-btn');
  const canvas = document.getElementById('game-canvas');

  let nickname = '';
  let customizer = null;

  function goToCustomize() {
    nickname = nicknameInput.value.trim();
    if (!nickname) {
      nicknameInput.style.borderColor = '#e94560';
      nicknameInput.focus();
      return;
    }

    loginScreen.classList.add('hidden');
    customizeScreen.classList.remove('hidden');

    customizer = new CharacterCustomizer();
    customizer.init();
  }

  function startGame() {
    const appearance = customizer.getAppearance();

    customizeScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');

    const game = new Game(canvas);
    game.init(nickname, appearance);
  }

  joinBtn.addEventListener('click', goToCustomize);
  nicknameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') goToCustomize();
  });

  enterBtn.addEventListener('click', startGame);
});
