document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');
    const optionsContainer = document.getElementById('options-container');

    // Define preset options
    const quickOptions = [
        "Track my order",
        "What are your hours?",
        "Do you accept credit cards?",
        "I need help",
        "Tell me a joke",
        "Return policy",
        "Contact support"
    ];

    // Render Options
    function renderOptions() {
        optionsContainer.innerHTML = '';
        quickOptions.forEach(optionText => {
            const btn = document.createElement('button');
            btn.classList.add('option-btn');
            btn.textContent = optionText;
            btn.addEventListener('click', () => {
                userInput.value = optionText;
                chatForm.dispatchEvent(new Event('submit'));
            });
            optionsContainer.appendChild(btn);
        });
    }

    renderOptions();

    // Enable Drag Scrolling for Options
    let isDown = false;
    let startX;
    let scrollLeft;

    optionsContainer.addEventListener('mousedown', (e) => {
        isDown = true;
        optionsContainer.classList.add('active');
        startX = e.pageX - optionsContainer.offsetLeft;
        scrollLeft = optionsContainer.scrollLeft;
    });

    optionsContainer.addEventListener('mouseleave', () => {
        isDown = false;
        optionsContainer.classList.remove('active');
    });

    optionsContainer.addEventListener('mouseup', () => {
        isDown = false;
        optionsContainer.classList.remove('active');
    });

    optionsContainer.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - optionsContainer.offsetLeft;
        const walk = (x - startX) * 2; // Scroll-fast
        optionsContainer.scrollLeft = scrollLeft - walk;
    });

    // Create Typing Indicator
    const typingIndicator = document.createElement('div');
    typingIndicator.classList.add('typing-indicator');
    typingIndicator.innerHTML = '<span></span><span></span><span></span>';
    chatBox.appendChild(typingIndicator);

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const message = userInput.value.trim();
        if (!message) return;

        // Add User Message
        appendMessage('user', message);
        userInput.value = '';

        // Show Typing Indicator
        showTyping();

        try {
            const formData = new FormData();
            formData.append('msg', message);

            const response = await fetch('/get', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) throw new Error('Network response was not ok');

            const data = await response.json();

            // Simulate a small delay for realism
            setTimeout(() => {
                hideTyping();
                appendMessage('bot', data.response);
            }, 600 + Math.random() * 500);

        } catch (error) {
            console.error('Error:', error);
            hideTyping();
            appendMessage('bot', "Sorry, I'm having trouble connecting to the server.");
        }
    });

    function appendMessage(sender, text) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', `${sender}-message`);

        const now = new Date();
        const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        messageDiv.innerHTML = `
            <div class="message-content">${text}</div>
            <span class="timestamp">${timeString}</span>
        `;

        // Insert before typing indicator
        chatBox.insertBefore(messageDiv, typingIndicator);
        scrollToBottom();
    }

    function showTyping() {
        typingIndicator.style.display = 'block';
        scrollToBottom();
    }

    function hideTyping() {
        typingIndicator.style.display = 'none';
    }

    function scrollToBottom() {
        chatBox.scrollTop = chatBox.scrollHeight;
    }
});
