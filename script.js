/* ========================================
   FOFO CORTES - JAVASCRIPT
======================================== */

(() => {
    "use strict";

    const reduzirMovimento = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const telaPequena = window.matchMedia("(max-width: 1020px)");


    /* ========================================
       1. MENU MOBILE
    ======================================== */

    function iniciarMenu() {
        const cabecalho = document.querySelector("header");
        const menu = document.querySelector("nav ul");

        if (!cabecalho || !menu) return;

        menu.id = menu.id || "menu-principal";

        const botao = document.createElement("button");
        botao.type = "button";
        botao.classList.add("botao-menu");
        botao.setAttribute("aria-controls", menu.id);
        cabecalho.appendChild(botao);

        function definirMenu(aberto) {
            menu.classList.toggle("menu-aberto", aberto);
            botao.textContent = aberto ? "✕" : "☰";
            botao.setAttribute("aria-expanded", String(aberto));
            botao.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
        }

        definirMenu(false);

        botao.addEventListener("click", () => {
            definirMenu(!menu.classList.contains("menu-aberto"));
        });

        // Fechar ao clicar em um link
        menu.addEventListener("click", (evento) => {
            if (evento.target.closest("a")) definirMenu(false);
        });

        // Fechar ao clicar fora do cabeçalho
        document.addEventListener("click", (evento) => {
            if (!cabecalho.contains(evento.target)) definirMenu(false);
        });

        // Fechar com ESC e devolver o foco ao botão
        document.addEventListener("keydown", (evento) => {
            if (evento.key === "Escape" && menu.classList.contains("menu-aberto")) {
                definirMenu(false);
                botao.focus();
            }
        });

        // Fechar ao voltar para a tela grande
        telaPequena.addEventListener("change", (evento) => {
            if (!evento.matches) definirMenu(false);
        });
    }


    /* ========================================
       2. LINK ATIVO NO MENU (conforme a rolagem)
    ======================================== */

    function iniciarLinkAtivo() {
        if (!("IntersectionObserver" in window)) return;

        const links = [...document.querySelectorAll("nav a[href^='#']")];

        // Só considera links que apontam para seções que existem
        const alvos = links
            .map((link) => ({
                link,
                secao: document.querySelector(link.getAttribute("href"))
            }))
            .filter((item) => item.secao);

        if (!alvos.length) return;

        const observador = new IntersectionObserver((entradas) => {
            entradas.forEach((entrada) => {
                if (!entrada.isIntersecting) return;

                alvos.forEach(({ link, secao }) => {
                    if (secao === entrada.target) {
                        link.setAttribute("aria-current", "true");
                    } else {
                        link.removeAttribute("aria-current");
                    }
                });
            });
        }, {
            // Linha de leitura no meio da tela
            rootMargin: "-45% 0px -50% 0px"
        });

        alvos.forEach(({ secao }) => observador.observe(secao));
    }


    /* ========================================
       3. ANIMAÇÕES AO ROLAR A PÁGINA
    ======================================== */

    function iniciarAnimacoes() {
        // Sem animação: o conteúdo já fica visível, sem esconder nada
        if (reduzirMovimento || !("IntersectionObserver" in window)) return;

        const secoes = document.querySelectorAll("main section");

        const observador = new IntersectionObserver((entradas) => {
            entradas.forEach((entrada) => {
                if (!entrada.isIntersecting) return;

                entrada.target.classList.add("visivel");
                observador.unobserve(entrada.target);
            });
        }, {
            threshold: 0.15
        });

        secoes.forEach((secao) => {
            secao.classList.add("animacao-scroll");
            observador.observe(secao);
        });
    }


    /* ========================================
       4. GALERIA INTERATIVA
    ======================================== */

    function iniciarGaleria() {
        const imagens = [...document.querySelectorAll(".galeria-fotos img")];

        if (!imagens.length) return;

        // Estrutura do visualizador
        const visualizador = document.createElement("div");
        visualizador.classList.add("visualizador");
        visualizador.setAttribute("role", "dialog");
        visualizador.setAttribute("aria-modal", "true");
        visualizador.setAttribute("aria-label", "Visualizador de imagens");

        visualizador.innerHTML = `
            <button type="button" class="fechar-visualizador"
                    aria-label="Fechar imagem">&times;</button>
            <button type="button" class="anterior-visualizador"
                    aria-label="Imagem anterior">&#8249;</button>
            <img src="" alt="">
            <button type="button" class="proximo-visualizador"
                    aria-label="Próxima imagem">&#8250;</button>
        `;

        document.body.appendChild(visualizador);

        const imagemAmpliada = visualizador.querySelector("img");
        const botaoFechar = visualizador.querySelector(".fechar-visualizador");
        const botaoAnterior = visualizador.querySelector(".anterior-visualizador");
        const botaoProximo = visualizador.querySelector(".proximo-visualizador");

        let indiceAtual = 0;
        let elementoAnterior = null;

        // Com uma única foto, não há o que navegar
        if (imagens.length < 2) {
            botaoAnterior.hidden = true;
            botaoProximo.hidden = true;
        }

        const estaAberto = () => visualizador.classList.contains("ativo");

        function mostrar(indice) {
            // Navegação circular
            indiceAtual = (indice + imagens.length) % imagens.length;

            const imagem = imagens[indiceAtual];

            imagemAmpliada.src = imagem.currentSrc || imagem.src;
            imagemAmpliada.alt = imagem.alt;
        }

        function abrir(indice) {
            elementoAnterior = document.activeElement;

            mostrar(indice);

            visualizador.classList.add("ativo");
            document.body.style.overflow = "hidden";

            botaoFechar.focus();
        }

        function fechar() {
            visualizador.classList.remove("ativo");
            document.body.style.overflow = "";

            // Devolve o foco para a foto que estava aberta
            if (elementoAnterior) elementoAnterior.focus();
        }

        // Preparar as fotos da galeria (clique e teclado)
        imagens.forEach((imagem, indice) => {
            imagem.loading = "lazy";
            imagem.tabIndex = 0;
            imagem.setAttribute("role", "button");
            imagem.setAttribute("aria-label", `Ampliar foto: ${imagem.alt}`);

            imagem.addEventListener("click", () => abrir(indice));

            imagem.addEventListener("keydown", (evento) => {
                if (evento.key === "Enter" || evento.key === " ") {
                    evento.preventDefault();
                    abrir(indice);
                }
            });
        });

        botaoFechar.addEventListener("click", fechar);
        botaoAnterior.addEventListener("click", () => mostrar(indiceAtual - 1));
        botaoProximo.addEventListener("click", () => mostrar(indiceAtual + 1));

        // Fechar clicando fora da imagem
        visualizador.addEventListener("click", (evento) => {
            if (evento.target === visualizador) fechar();
        });

        // Teclado: ESC, setas e foco preso dentro do visualizador
        document.addEventListener("keydown", (evento) => {
            if (!estaAberto()) return;

            if (evento.key === "Escape") {
                fechar();
            } else if (evento.key === "ArrowLeft") {
                mostrar(indiceAtual - 1);
            } else if (evento.key === "ArrowRight") {
                mostrar(indiceAtual + 1);
            } else if (evento.key === "Tab") {
                const focaveis = [...visualizador.querySelectorAll("button:not([hidden])")];
                const primeiro = focaveis[0];
                const ultimo = focaveis[focaveis.length - 1];

                if (evento.shiftKey && document.activeElement === primeiro) {
                    evento.preventDefault();
                    ultimo.focus();
                } else if (!evento.shiftKey && document.activeElement === ultimo) {
                    evento.preventDefault();
                    primeiro.focus();
                }
            }
        });

        // Deslizar no celular para trocar de foto
        let inicioToque = 0;

        visualizador.addEventListener("touchstart", (evento) => {
            inicioToque = evento.changedTouches[0].clientX;
        }, { passive: true });

        visualizador.addEventListener("touchend", (evento) => {
            const diferenca = evento.changedTouches[0].clientX - inicioToque;

            if (Math.abs(diferenca) < 50) return;

            mostrar(indiceAtual + (diferenca < 0 ? 1 : -1));
        }, { passive: true });
    }


    /* ========================================
       5. BOTÃO VOLTAR AO TOPO
    ======================================== */

    function iniciarVoltarTopo() {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.textContent = "↑";
        botao.classList.add("voltar-topo");
        botao.setAttribute("aria-label", "Voltar ao topo");

        document.body.appendChild(botao);

        let aguardando = false;

        function atualizar() {
            botao.classList.toggle("mostrar", window.scrollY > 400);
            aguardando = false;
        }

        // Evita rodar a cada pixel rolado
        window.addEventListener("scroll", () => {
            if (aguardando) return;

            aguardando = true;
            requestAnimationFrame(atualizar);
        }, { passive: true });

        botao.addEventListener("click", () => {
            window.scrollTo({
                top: 0,
                behavior: reduzirMovimento ? "auto" : "smooth"
            });
        });

        atualizar();
    }


    /* ========================================
       6. ANO AUTOMÁTICO NO RODAPÉ
    ======================================== */

    function iniciarAnoRodape() {
        const rodape = [...document.querySelectorAll("footer p")]
            .find((paragrafo) => paragrafo.textContent.includes("©"));

        if (!rodape) return;

        rodape.textContent =
            `© ${new Date().getFullYear()} FOFO CORTES. Todos os direitos reservados.`;
    }


    /* ========================================
       7. IMAGENS: CARREGAMENTO PREGUIÇOSO
    ======================================== */

    function iniciarImagens() {
        document.querySelectorAll(".membros-equipe img").forEach((imagem) => {
            imagem.loading = "lazy";
        });
    }


    /* ========================================
       INICIALIZAÇÃO
    ======================================== */

    iniciarMenu();
    iniciarLinkAtivo();
    iniciarAnimacoes();
    iniciarGaleria();
    iniciarVoltarTopo();
    iniciarAnoRodape();
    iniciarImagens();
})();
