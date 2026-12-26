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

// Altere aqui se o arquivo na pasta assets tiver outro nome
const CAMINHO_MUSICA = "assets/back-in-black.mp3";

if (backgroundMusic) {
    if (!backgroundMusic.getAttribute("src") || backgroundMusic.getAttribute("src") === "assets/jarvis-background.mp3") {
        backgroundMusic.src = CAMINHO_MUSICA;
    }

    backgroundMusic.addEventListener("error", () => {
        if (musicButton) {
            musicButton.textContent = "♫ ÁUDIO NÃO ENCONTRADO";
        }
        adicionarMensagem(
            "J.A.R.V.I.S.",
            `Não consegui carregar o áudio em "${backgroundMusic.currentSrc || backgroundMusic.src}". Confira o nome exato do arquivo MP3 dentro da pasta assets.`,
            "jarvis"
        );
    });
}

// Configura a chave da OpenAI (ChatGPT) apenas no seu navegador
if (configApiButton) {
    configApiButton.addEventListener("click", () => {
        const atual = localStorage.getItem("jarvis_openai_key") || "";
        const novaChave = prompt(
            "Cole sua chave da OpenAI / ChatGPT (geralmente começa com sk-... e fica salva somente neste navegador):",
            atual
        );
        if (novaChave !== null) {
            localStorage.setItem("jarvis_openai_key", novaChave.trim());
            adicionarMensagem("J.A.R.V.I.S.", "Chave da OpenAI (ChatGPT) salva neste navegador.", "jarvis");
        }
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

async function perguntarParaIA(pergunta) {
    const apiKey = (localStorage.getItem("jarvis_openai_key") || "").trim();
    if (!apiKey) {
        return "Nenhuma chave do ChatGPT configurada. Clique em 'CONFIGURAR IA' no topo para colar sua chave, ou use comandos como 'abrir youtube', 'como está o dia hoje' ou 'notícias'.";
    }

    const hojeStr = new Date().toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric"
    });

    try {
        const resposta = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: "gpt-4o-mini",
                messages: [
                    {
                        role: "system",
                        content: `Você é o J.A.R.V.I.S., um assistente em português claro, educado e direto. Data de hoje: ${hojeStr}. Responda de forma objetiva em poucas frases.`
                    },
                    {
                        role: "user",
                        content: pergunta
                    }
                ]
            })
        });

        const data = await resposta.json();

        if (!resposta.ok) {
            const detalhe = data?.error?.message || `Erro HTTP ${resposta.status}`;
            return `A API da OpenAI retornou um aviso: ${detalhe}`;
        }

        const texto = data?.choices?.[0]?.message?.content;
        return texto || "A API respondeu sem texto. Tente reformular a pergunta.";
    } catch (erro) {
        console.error(erro);
        return "Falha de rede ao conectar com a OpenAI. Verifique sua conexão ou se algo bloqueou a requisição.";
    }
}

async function responderComando(entrada) {
    const texto = entrada.trim();
    const normalizado = texto.toLowerCase();

    // 1. Abrir YouTube
    if (normalizado.includes("abrir youtube") || normalizado.includes("abre o youtube")) {
        window.open("https://www.youtube.com", "_blank", "noopener,noreferrer");
        return "Abrindo o YouTube.";
    }

    // 2. Pesquisar no YouTube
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

    // 3. Como está o dia hoje / clima / data
    if (
        normalizado.includes("como está o dia") ||
        normalizado.includes("como esta o dia") ||
        normalizado.includes("dia de hoje") ||
        normalizado.includes("tempo hoje") ||
        normalizado.includes("clima hoje")
    ) {
        const dataHoje = new Date().toLocaleDateString("pt-BR", {
            weekday: "long",
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
        window.open("https://www.google.com/search?q=previsao+do+tempo+hoje", "_blank", "noopener,noreferrer");
        return `Hoje é ${dataHoje}. Abri a previsão do tempo para você conferir o clima atualizado.`;
    }

    // 4. Notícias
    if (
        normalizado.includes("noticia") ||
        normalizado.includes("notícia") ||
        normalizado.includes("noticias") ||
        normalizado.includes("notícias")
    ) {
        window.open("https://g1.globo.com/", "_blank", "noopener,noreferrer");
        return "Abrindo o portal de notícias para você acompanhar os destaques de hoje.";
    }

    // 5. Hora atual
    if (normalizado.includes("que horas") || normalizado.includes("hora")) {
        const agora = new Date().toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit"
        });
        return `Agora são ${agora}.`;
    }

    // 6. Perguntas abertas vão para o ChatGPT (OpenAI)
    return await perguntarParaIA(texto);
}

async function processarComando(entrada) {
    const texto = entrada.trim();
    if (!texto) return;

    adicionarMensagem("VOCÊ", texto, "user");
    statusEl.textContent = "PROCESSANDO...";

    const resposta = await responderComando(texto);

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

    musicButton.addEventListener("click", async () => {
        if (backgroundMusic.paused) {
            try {
                await backgroundMusic.play();
                musicButton.textContent = "♫ PAUSAR MÚSICA";
            } catch (err) {
                console.error(err);
                adicionarMensagem(
                    "J.A.R.V.I.S.",
                    "Não foi possível iniciar a música. Verifique se o arquivo MP3 está na pasta assets com o nome correto.",
                    "jarvis"
                );
            }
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
