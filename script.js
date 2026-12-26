const userInput = document.getElementById("userInput");
const sendButton = document.getElementById("sendButton");
const chatMessages = document.getElementById("chatMessages");
const micButton = document.getElementById("micButton");
const statusText = document.getElementById("status");

// Configuração de reconhecimento de voz
const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition = null;
let listening = false;

if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.lang = "pt-BR";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
        listening = true;
        micButton.classList.add("listening");
        statusText.textContent = "OUVINDO COMANDO...";
    };

    recognition.onend = () => {
        listening = false;
        micButton.classList.remove("listening");
        statusText.textContent = "AGUARDANDO COMANDO...";
    };

    recognition.onresult = (event) => {
        const transcript =
            event.results[0][0].transcript;

        userInput.value = transcript;
        sendMessage();
    };

    recognition.onerror = () => {
        statusText.textContent = "ERRO NO RECONHECIMENTO DE VOZ";
    };
}

// Iniciar microfone
micButton.addEventListener("click", () => {
    if (!recognition) {
        addMessage(
            "J.A.R.V.I.S.",
            "Seu navegador não oferece reconhecimento de voz compatível. Experimente utilizar o Google Chrome."
        );
        return;
    }

    if (listening) {
        recognition.stop();
    } else {
        try {
            recognition.start();
        } catch (error) {
            statusText.textContent = "MICROFONE INDISPONÍVEL";
        }
    }
});

// Adicionar mensagens ao terminal
function addMessage(sender, text) {
    const message = document.createElement("div");

    message.className =
        sender === "VOCÊ"
            ? "message user-message"
            : "message jarvis-message";

    const title = document.createElement("strong");
    title.textContent = sender;

    const paragraph = document.createElement("p");
    paragraph.textContent = text;

    message.appendChild(title);
    message.appendChild(paragraph);

    chatMessages.appendChild(message);

    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Resposta falada
function speak(text) {
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);

    speech.lang = "pt-BR";
    speech.rate = 1;
    speech.pitch = 0.9;
    speech.volume = 1;

    window.speechSynthesis.speak(speech);
}

// Respostas e comandos básicos
function getResponse(command) {
    const text = command.toLowerCase();

    if (text.includes("olá") || text.includes("oi jarvis")) {
        return "Olá! É um prazer falar com você. Todos os meus sistemas estão operacionais.";
    }

    if (text.includes("seu nome")) {
        return "Meu nome é JARVIS. Just A Rather Very Intelligent System.";
    }

    if (text.includes("horas")) {
        return "Agora são " +
            new Date().toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit"
            }) + ".";
    }

    if (text.includes("data")) {
        return "Hoje é " +
            new Date().toLocaleDateString("pt-BR") + ".";
    }

    if (text.includes("abrir youtube")) {
        window.open(
            "https://www.youtube.com/",
            "_blank",
            "noopener,noreferrer"
        );
        return "Abrindo o YouTube. Senhor.";
    }

    if (text.includes("abrir google")) {
        window.open(
            "https://www.google.com/",
            "_blank",
            "noopener,noreferrer"
        );
        return "Abrindo o Google.";
    }

    if (text.includes("como você está")) {
        return "Estou funcionando perfeitamente. Todos os sistemas estão estáveis.";
    }

    if (text.includes("quem é você")) {
        return "Sou seu assistente virtual pessoal. Estou aqui para auxiliar em suas tarefas.";
    }

    if (text.includes("ajuda") || text.includes("comandos")) {
        return "Atualmente posso informar as horas, consultar a data, abrir o Google e o YouTube, além de responder algumas mensagens básicas.";
    }

    if (text.includes("obrigado") || text.includes("obrigada")) {
        return "Disponha, senhor. Estou sempre pronto para ajudar.";
    }

    return "Entendido, senhor. Ainda estou aprendendo a executar esse tipo de solicitação. Minha inteligência artificial completa será integrada em uma próxima atualização.";
}

// Enviar mensagem
function sendMessage() {
    const text = userInput.value.trim();

    if (!text) return;

    addMessage("VOCÊ", text);

    userInput.value = "";

    statusText.textContent = "PROCESSANDO COMANDO...";

    setTimeout(() => {
        const response = getResponse(text);

        addMessage("J.A.R.V.I.S.", response);

        speak(response);

        statusText.textContent = "AGUARDANDO COMANDO...";
    }, 500);
}

// Botão de envio
sendButton.addEventListener("click", sendMessage);

// Enviar usando Enter
userInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        sendMessage();
    }
});
