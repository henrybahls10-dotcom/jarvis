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

if (configApiButton) {
    configApiButton.addEventListener("click", () => {
        adicionarMensagem(
            "J.A.R.V.I.S.",
            "Modo gratuito por comandos ativado: não é preciso pagar nem inserir chave de API.",
            "jarvis"
        );
    });
}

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

function responderPorComandos(entrada) {
    const texto = entrada.trim();
    const normalizado = texto.toLowerCase();

    // 1. Abrir YouTube ou pesquisar no YouTube
    if (normalizado.includes("abrir youtube") || normalizado.includes("abre o youtube")) {
        window.open("https://www.youtube.com", "_blank", "noopener,noreferrer");
        return "Abrindo o YouTube.";
    }

    if (normalizado.startsWith("pesquisar no youtube ") || normalizado.startsWith("tocar ")) {
        const termo = normalizado.startsWith("pesquisar no youtube ")
            ? texto.slice("pesquisar no youtube ".length)
            : texto.slice("tocar ".length);
        window.open(
            `https://www.youtube.com/results?search_query=${encodeURIComponent(termo)}`,
            "_blank",
            "noopener,noreferrer"
        );
        return `Buscando "${termo}" no YouTube.`;
    }

    // 2. Como está o dia / clima / data / hora
    if (
        normalizado.includes("como está o dia") ||
        normalizado.includes("como esta o dia") ||
        normalizado.includes("tempo hoje") ||
        normalizado.includes("clima hoje")
    ) {
        window.open("https://www.google.com/search?q=previsao+do+tempo+hoje", "_blank", "noopener,noreferrer");
        return "Abrindo a previsão do tempo de hoje para você acompanhar os detalhes.";
    }

    if (normalizado.includes("que dia é hoje") || normalizado.includes("data de hoje")) {
        const dataHoje = new Date().toLocaleDateString("pt-BR", {
            weekday: "long",
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
        return `Hoje é ${dataHoje}.`;
    }

    if (normalizado.includes("que horas") || normalizado.includes("hora")) {
        const agora = new Date().toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit"
        });
        return `Agora são ${agora}.`;
    }

    // 3. Notícias
    if (normalizado.includes("noticia") || normalizado.includes("notícia") || normalizado.includes("noticias") || normalizado.includes("notícias")) {
        window.open("https://g1.globo.com/", "_blank", "noopener,noreferrer");
        return "Abrindo o portal de notícias G1 para você ver os destaques de hoje.";
    }

    // 4. Comandos disponíveis / ajuda
    if (normalizado.includes("o que você faz") || normalizado.includes("ajuda") || normalizado.includes("comandos")) {
        return "Posso abrir o YouTube, pesquisar no YouTube ou no Google, mostrar a previsão do tempo, abrir notícias e informar a data ou a hora.";
    }

    // 5. Fallback para qualquer outra pergunta: pesquisa no Google sem exigir API paga
    window.open(
        `https://www.google.com/search?q=${encodeURIComponent(texto)}`,
        "_blank",
        "noopener,noreferrer"
    );
    return `Não tenho IA paga conectada, então abri uma busca no Google sobre "${texto}".`;
}

function processarComando(entrada) {
    const texto = entrada.trim();
    if (!texto) return;

    adicionarMensagem("VOCÊ", texto, "user");
    statusEl.textContent = "PROCESSANDO...";

    const resposta = responderPorComandos(texto);

    adicionarMensagem("J.A.R.V.I.S.", resposta, "jarvis");
    falar(resposta);
    statusEl.textContent = "SISTEMA EM ESPERA";
}

if (chatForm && textInput) {
    chatForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const valor = textInput.value;
        textInput.value = "";
        processarComando(valor);
    });
}

if (backgroundMusic && volumeControl && musicButton) {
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
}

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition && micButton) {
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
} else if (micStatus) {
    micStatus.textContent = "NAVEGADOR SEM SUPORTE A VOZ (USE O CAMPO DE TEXTO)";
}
