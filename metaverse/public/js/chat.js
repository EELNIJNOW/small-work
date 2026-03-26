class Chat {
  constructor() {
    this.chatLog = document.getElementById('chat-log');
    this.chatInput = document.getElementById('chat-input');
    this.chatSendBtn = document.getElementById('chat-send-btn');
    this.maxMessages = 20;
  }

  init(network, playerManager) {
    this.network = network;
    this.playerManager = playerManager;

    this.chatSendBtn.addEventListener('click', () => this.send());
    this.chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        this.send();
      }
    });
  }

  send() {
    const message = this.chatInput.value.trim();
    if (!message) return;

    this.network.sendChat(message);
    this.chatInput.value = '';
  }

  addMessage(data) {
    const div = document.createElement('div');
    div.className = 'chat-message';

    const sender = document.createElement('span');
    sender.className = 'sender';
    sender.style.color = data.senderColor || '#e94560';
    sender.textContent = data.senderNickname + ': ';

    const text = document.createElement('span');
    text.className = 'text';
    text.textContent = data.message;

    div.appendChild(sender);
    div.appendChild(text);
    this.chatLog.appendChild(div);

    // Show chat bubble on player avatar
    const player = this.playerManager.getPlayer(data.senderId);
    if (player) {
      player.showChatBubble(data.message);
    }

    this.trimMessages();
    this.scrollToBottom();
  }

  addSystemMessage(message) {
    const div = document.createElement('div');
    div.className = 'system-message';
    div.textContent = message;
    this.chatLog.appendChild(div);

    this.trimMessages();
    this.scrollToBottom();
  }

  trimMessages() {
    while (this.chatLog.children.length > this.maxMessages) {
      this.chatLog.removeChild(this.chatLog.firstChild);
    }
  }

  scrollToBottom() {
    this.chatLog.scrollTop = this.chatLog.scrollHeight;
  }

  focus() {
    this.chatInput.focus();
  }

  blur() {
    this.chatInput.blur();
  }

  isFocused() {
    return document.activeElement === this.chatInput;
  }
}
