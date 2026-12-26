const statusEl = document.getElementById("status");
const micButton = document.getElementById("micButton");
const micStatus = document.getElementById("micStatus");
const chatMessages = document.getElementById("chatMessages");
const chatForm = document.getElementById("chatForm");
const textInput = document.getElementById("textInput");
const musicButton = document.getElementById("musicButton");
const volumeControl = document.getElementById("volumeControl");
const backgroundMusic = document.getElementById("backgroundMusic");
const configApiButton = document.getElementById("configApiButton");

// Salva a chave apenas no seu navegador (nunca vai para o GitHub)
configApiButton.addEventListener("click", () => {
    const atual = localStorage.getItem("jarvis_gemini_key") || "";
    const novaChave = prompt(
        "Cole sua chave da Gemini API (ela fica salva somente neste navegador):",
        atual
    );
    if (novaChave !== null) {
        localStorage.setItem("jarvis_gemini_key", novaChave.trim());
        adicionarMensagem("J.A.R.V.I.S.", "Configuração de IA atualizada neste navegador.", "jarvis");
    }
});

function adicionarMensagem(remetente, texto, tipo) {
    const div = document.createElement("div");
    div.className = `message ${tipo === "user" ? "user-message" : "jarvis-message"}`;
    div.innerHTML = `<strong>${remetente}</strong><p>${texto}</p>`;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function falar(texto) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(texto);
    utterance.lang = "pt-BR";
    utterance.rate = 1.05;
    window.speechSynthesis.speak(utterance);
}

async function perguntarParaIA(pergunta) {
    const apiKey = localStorage.getItem("jarvis_gemini_key");
    if (!apiKey) {
        return "Para responder perguntas abertas, clique em 'CONFIGURAR IA' no topo e adicione sua chave da API do Gemini.";
    }

    try {
        const resposta = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: `Você é o J.A.R.V.I.S., um assistente em português claro, educado e direto. Responda em poucas frases: ${pergunta}`
                        }]
                    }]
                })
            }
        );

        const data = await resposta.json();
        const texto = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        return texto || "Não consegui gerar uma resposta agora.";
    } catch (erro) {
        console.error(erro);
        return "Ocorreu um erro ao conectar com a inteligência artificial.";
    }
}

async function processarComando(entrada) {
    const texto = entrada.trim();
    if (!texto) return;

    const normalizado = texto.toLowerCase();
    adicionarMensagem("VOCÊ", texto, "user");
    statusEl.textContent = "PROCESSANDO...";

    let resposta = "";

    // Comandos diretos
    if (normalizado.includes("abrir youtube") || normalizado.includes("abre o youtube")) {
        window.open("https://www.youtube.com", "_blank", "noopener,noreferrer");
        resposta = "Abrindo o YouTube.";
    } else if (normalizado.startsWith("pesquisar no youtube ")) {
        const busca = encodeURIComponent(texto.slice("pesquisar no youtube ".length));
        window.open(`https://www.youtube.com/results?search_query=${busca}`, "_blank", "noopener,noreferrer");
        resposta = "Abrindo os resultados no YouTube.";
    } else if (normalizado.startsWith("pesquisar ")) {
        const busca = encodeURIComponent(texto.slice("pesquisar ".length));
        window.open(`https://www.google.com/search?q=${busca}`, "_blank", "noopener,noreferrer");
        resposta = "Pesquisando no Google.";
    } else if (normalizado.includes("que horas") || normalizado.includes("hora")) {
        const agora = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
        resposta = `Agora são ${agora}.`;
    } else {
        // Perguntas abertas vão para a IA
        resposta = await perguntarParaIA(texto);
    }

    adicionarMensagem("J.A.R.V.I.S.", resposta, "jarvis");
    falar(resposta);
    statusEl.textContent = "SISTEMA EM ESPERA";
}

// Envio por texto
chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const valor = textInput.value;
    textInput.value = "";
    processarComando(valor);
});

// Controle de música
backgroundMusic.volume = Number(volumeControl.value);
volumeControl.addEventListener("input", () => {
    backgroundMusic.volume = Number(volumeControl.value);
});
musicButton.addEventListener("click", () => {
    if (backgroundMusic.paused) {
        backgroundMusic.play().catch(() => {});
        musicButton.textContent = "♫ PAUSAR MÚSICA";
    } else {
        backgroundMusic.pause();
        musicButton.textContent = "♫ LIGAR MÚSICA";
    }
});

// Reconhecimento de voz (Web Speech API)
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.lang = "pt-BR";
    recognition.interimResults = false;

    micButton.addEventListener("click", () => {
        recognition.start();
        micButton.classList.add("listening");
        micStatus.textContent = "OUVINDO...";
        statusEl.textContent = "ESCUTANDO COMANDO...";
    });

    recognition.onresult = (event) => {
        const fala = event.results[0][0].transcript;
        processarComando(fala);
    };

    recognition.onend = () => {
        micButton.classList.remove("listening");
        micStatus.textContent = "ATIVAR RECONHECIMENTO DE VOZ";
    };

    recognition.onerror = () => {
        micButton.classList.remove("listening");
        micStatus.textContent = "ERRO NO MICROFONE - TENTE NOVAMENTE";
        statusEl.textContent = "SISTEMA EM ESPERA";
    };
} else {
    micStatus.textContent = "NAVEGADOR SEM SUPORTE A VOZ (USE O CAMPO DE TEXTO)";
}
