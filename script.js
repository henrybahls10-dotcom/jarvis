async function processarEntrada(textoUsuario) {
  const textoLimpo = textoUsuario.trim();
  const normalizado = textoLimpo.toLowerCase();

  // 1. Comandos diretos (ex.: abrir YouTube)
  if (normalizado.includes("abrir youtube") || normalizado.includes("abre o youtube")) {
    window.open("https://www.youtube.com", "_blank", "noopener,noreferrer");
    return "Abrindo o YouTube, senhor.";
  }

  // Exemplo de outro comando útil: pesquisar no YouTube
  if (normalizado.startsWith("pesquisar no youtube ")) {
    const busca = encodeURIComponent(textoLimpo.slice("pesquisar no youtube ".length));
    window.open(`https://www.youtube.com/results?search_query=${busca}`, "_blank", "noopener,noreferrer");
    return "Aqui estão os resultados no YouTube.";
  }

  // 2. Perguntas abertas -> envia para a IA
  return await perguntarParaIA(textoLimpo);
}
