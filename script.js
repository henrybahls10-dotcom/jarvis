const chatMessages = document.getElementById("chatMessages");
const micButton = document.getElementById("micButton");
const micStatus = document.getElementById("micStatus");
const statusText = document.getElementById("status");
const musicButton = document.getElementById("musicButton");
const music = document.getElementById("backgroundMusic");
const volumeControl = document.getElementById("volumeControl");
const reactor = document.querySelector(".reactor-container");

// CONFIGURAÇÃO DE VOZ
const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

let recognition = null;
let voiceEnabled = false;
let listening = false;
let waitingForCommand = false;
let commandTimeout = null;
let speaking = false;

// MENSAGENS
function addMessage(sender, text) {
    const message = document.createElement("div");

    message.className = sender === "VOCÊ"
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

// VOZ DO JARVIS
function speak(text) {
    return new Promise((resolve) => {
        if (!window.speechSynthesis) {
            resolve();
            return;
        }

        window.speechSynthesis.cancel();

        const speech = new SpeechSynthesisUtterance(text);
        speech.lang = "pt-BR";
        speech.rate = 0.95;
        speech.pitch = 0.85;
        speech.volume = 1;

        speaking = true;
        reactor.classList.add("active");
        statusText.textContent = "J.A.R.V.I.S. RESPONDENDO...";

        speech.onend = () => {
            speaking = false;
            reactor.classList.remove("active");
            resolve();
        };

        speech.onerror = () => {
            speaking = false;
            reactor.classList.remove("active");
            resolve();
        };

        window.speechSynthesis.speak(speech);
    });
}

// REINICIAR RECONHECIMENTO
function restartRecognition() {
    if (!voiceEnabled || speaking || !recognition) return;

    setTimeout(() => {
        if (!voiceEnabled || listening || speaking) return;

        try {
            recognition.start();
        } catch (error) {
            console.log("Reconhecimento aguardando...");
        }
    }, 400);
}

// COMANDOS DO JARVIS
async function processCommand(command) {
    addMessage("VOCÊ", command);

    statusText.textContent = "PROCESSANDO COMANDO...";

    const text = command.toLowerCase();
    let response;

    if (text.includes("olá") || text.includes("oi")) {
        response = "Olá, senhor. Todos os sistemas estão operacionais.";
    }

    else if (text.includes("horas")) {
        response = "Agora são " +
            new Date().toLocaleTimeString("pt-BR");
    }

    else if (text.includes("data")) {
        response = "Hoje é " +
            new Date().toLocaleDateString("pt-BR");
    }

    else if (text.includes("abrir youtube")) {
        window.open("https://www.youtube.com/",
            "_blank", "noopener,noreferrer");
        response = "Abrindo o YouTube, senhor.";
    }

    else if (text.includes("abrir google")) {
        window.open("https://www.google.com/",
            "_blank", "noopener,noreferrer");
        response = "Abrindo o Google.";
    }

    else if (text.includes("quem é você")) {
        response = "Sou JARVIS, seu assistente virtual pessoal.";
    }

    else if (text.includes("como você está")) {
        response = "Estou funcionando perfeitamente, senhor.";
    }

    else if (text.includes("desligar música")) {
        music.pause();
        musicButton.textContent = "♫ LIGAR MÚSICA";
        response = "Música ambiente desligada.";
    }

    else if (text.includes("ligar música")) {
        try {
            await music.play();
            musicButton.textContent = "♫ DESLIGAR MÚSICA";
            response = "Música ambiente ativada.";
        } catch {
            response = "Não consegui iniciar a música. Verifique o arquivo de áudio.";
        }
    }

    else if (text.includes("ajuda")) {
        response = "Posso informar as horas, consultar a data, abrir sites e controlar a música ambiente.";
    }

    else {
        response = "Comando recebido, senhor. Ainda não possuo inteligência artificial conectada para responder a perguntas abertas.";
    }

    addMessage("J.A.R.V.I.S.", response);

    await speak(response);

    statusText.textContent = "AGUARDANDO COMANDO...";

    if (voiceEnabled) {
        restartRecognition();
    }
}

// RECONHECIMENTO DE VOZ
if (SpeechRecognition) {

    recognition = new SpeechRecognition();

    recognition.lang = "pt-BR";
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
        listening = true;
        micButton.classList.add("listening");
        micStatus.textContent = "MICROFONE ATIVO";
    };

    recognition.onend = () => {
        listening = false;
        micButton.classList.remove("listening");

        if (voiceEnabled && !speaking) {
            restartRecognition();
        }
    };

    recognition.onresult = async (event) => {

        const result = event.results[event.results.length - 1];

        if (!result.isFinal || speaking) return;

        const transcript = result[0].transcript
            .toLowerCase()
            .trim();

        console.log("Voz reconhecida:", transcript);

        // Detecta a palavra JARVIS
        if (transcript.includes("jarvis")) {

            const command = transcript
                .replace(/\bjarvis\b/gi, "")
                .trim();

            if (command.length > 0) {
                waitingForCommand = false;
                clearTimeout(commandTimeout);

                recognition.stop();
                await processCommand(command);
                return;
            }

            waitingForCommand = true;

            statusText.textContent = "ÀS SUAS ORDENS...";

            addMessage("J.A.R.V.I.S.", "Às suas ordens, senhor.");

            recognition.stop();

            await speak("Às suas ordens, senhor. Qual é o comando?");

            commandTimeout = setTimeout(() => {
                waitingForCommand = false;
                statusText.textContent = "AGUARDANDO PALAVRA DE ATIVAÇÃO";
            }, 10000);

            restartRecognition();
            return;
        }

        // Aguarda o comando após falar JARVIS
        if (waitingForCommand) {
            waitingForCommand = false;
            clearTimeout(commandTimeout);

            recognition.stop();
            await processCommand(transcript);
        }
    };

    recognition.onerror = (event) => {
        console.log("Erro de voz:", event.error);

        if (event.error === "not-allowed") {
            voiceEnabled = false;
            statusText.textContent = "PERMISSÃO DE MICROFONE NEGADA";
            micStatus.textContent = "MICROFONE DESATIVADO";
        }
    };
}

// ATIVAR E DESATIVAR VOZ
micButton.addEventListener("click", async () => {

    if (!recognition) {
        alert("Utilize o Google Chrome ou Edge para reconhecimento de voz.");
        return;
    }

    if (voiceEnabled) {
        voiceEnabled = false;
        waitingForCommand = false;
        clearTimeout(commandTimeout);
        recognition.stop();

        statusText.textContent = "SISTEMA EM ESPERA";
        micStatus.textContent = "ATIVAR RECONHECIMENTO DE VOZ";

        return;
    }

    voiceEnabled = true;

    statusText.textContent = "INICIALIZANDO SISTEMA DE VOZ...";

    try {
        recognition.start();
    } catch (error) {
        voiceEnabled = false;
        statusText.textContent = "NÃO FOI POSSÍVEL ATIVAR";
    }
});

// CONTROLE DA MÚSICA
music.volume = Number(volumeControl.value);

musicButton.addEventListener("click", async () => {

    if (music.paused) {
        try {
            await music.play();
            musicButton.textContent = "♫ DESLIGAR MÚSICA";
        } catch (error) {
            alert("Não foi possível reproduzir o áudio. Verifique o arquivo de música.");
        }
    } else {
        music.pause();
        musicButton.textContent = "♫ LIGAR MÚSICA";
    }
});

volumeControl.addEventListener("input", () => {
    music.volume = Number(volumeControl.value);
});

// INICIALIZAÇÃO
statusText.textContent = "SISTEMA PRONTO PARA ATIVAÇÃO";
