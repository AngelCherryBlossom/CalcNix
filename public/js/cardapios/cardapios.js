
const areaCh = document.querySelector(".selectPrato");
const bCriar = document.getElementById("criarCardapio");
const pnnCardapios = document.getElementById("pannelCardapio");
const campoNomeCard = document.getElementById("nomeCardapio");

let pratChoosen = [];
let cardapioEditar = null;

function normalTexto(text) {
    return text
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}


function cleanCard() {
    areaCh.innerHTML = "";
    pratChoosen = [];
    campoNomeCard.value = "";
}

// Cancela edição e volta modo criar
function cancelarEdicao() {
    cardapioEditar = null;
    cleanCard();
    bCriar.textContent = "Criar";
}

// Adiciona um prato à seleção
function addPrato(prato) {
    if (jaEscolhido(prato)) {
        return;
    }

    pratChoosen.push(prato);

    const item = document.createElement("div");
    item.classList.add("prato-ecolhido");

    const nome = document.createElement("span");
    nome.textContent = prato.nome;

    const valor = document.createElement("span");
    valor.textContent = Number(prato.valorFinal).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

    const btnDel = document.createElement("button");
    btnDel.textContent = "Excluir";
    btnDel.classList.add("btn-ex");

    btnDel.addEventListener("click", evento => {
        evento.stopPropagation();

        pratChoosen = pratChoosen.filter(receita =>
            receita.id !== prato.id
        );

        item.remove();

        exibePratos(findPratos.value);
    });

    item.appendChild(nome);
    item.appendChild(valor);
    item.appendChild(btnDel);

    areaCh.appendChild(item);
}


function jaEscolhido(prato) {
    return pratChoosen.some(receita =>
        normalTexto(receita.nome) === normalTexto(prato.nome)
    );
}

// Inicia editar cardápio
function editarCard(cardapio) {
    cardapioEditar = cardapio.id;

    cleanCard();

    campoNomeCard.value = cardapio.nome;

    (cardapio.pratos || []).forEach(prato => {
        addPrato(prato);
    });

    bCriar.textContent = "Salvar alterações";

    exibePratos(findPratos.value);

    campoNomeCard.focus();
}

// Criar ou editar cardápio
bCriar.addEventListener("click", async () => {
    const nome = campoNomeCard.value.trim();

    if (!nome) {
        alert("Nomeie o cardápio.");
        return;
    }

    if (pratChoosen.length === 0) {
        alert("Adicione ao menos um prato.");
        return;
    }

    const editar = cardapioEditar !== null;

    try {
        const resposta = await fetch(
            editar
                ? `/api/cardapios/${cardapioEditar}`
                : "/api/cardapios",
            {
                method: editar ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    nome,
                    pratos: pratChoosen
                })
            }
        );

        const dados = await resposta.json();

        if (!resposta.ok) {
            alert(
                dados.erro ||
                (editar
                    ? "Não foi possível atualizar o cardápio."
                    : "Não foi possível criar o cardápio.")
            );
            return;
        }

        await carregarCardapios();

        const msg = document.createElement("div");
        msg.textContent = editar
            ? "Cardápio atualizado com sucesso!"
            : "Cardápio criado com sucesso!";

        msg.classList.add("mens-sucesso");

        document.body.appendChild(msg);

        setTimeout(() => {
            msg.remove();
        }, 700);

        cancelarEdicao();

    } catch (erro) {
        console.error("Erro ao salvar cardápio:", erro);
        alert(erro.message);
    }
});

// Exibe os cardápios
function exibeCard(cardapios) {
    pnnCardapios.innerHTML = "";

    cardapios.forEach(cardapio => {
        const item = document.createElement("div");
        item.classList.add("card-item");

        const nome = document.createElement("h3");
        nome.classList.add("cardapio-nome");
        nome.textContent = cardapio.nome;

        const lista = document.createElement("div");
        lista.classList.add("cardapio-pratos");

        const pratos = cardapio.pratos || [];

        pratos.forEach(prato => {
            const linha = document.createElement("div");
            linha.classList.add("cardapio-prato");

            const nomePrato = document.createElement("div");
            nomePrato.textContent = prato.nome + ": ";
            nomePrato.classList.add("pratoCard-nome");

            const infoPrato = document.createElement("div");
            infoPrato.classList.add("info-Prato");

            const porcoesPrato = document.createElement("span");
            porcoesPrato.textContent = prato.porcoes + " porções";

            const caloriasPrato = document.createElement("span");
            caloriasPrato.textContent = prato.calorias + " kCal";

            const valorPrato = document.createElement("span");
            valorPrato.textContent = Number(prato.valorFinal).toLocaleString(
                "pt-BR",
                {
                    style: "currency",
                    currency: "BRL"
                }
            );

            infoPrato.appendChild(nomePrato);
            infoPrato.appendChild(caloriasPrato);
            infoPrato.appendChild(porcoesPrato);

            linha.appendChild(infoPrato);
            linha.appendChild(valorPrato);

            lista.appendChild(linha);
        });
        const botoes = document.createElement("div");
        botoes.classList.add("card-buttons");

        // Botão editar
        const btnEdit = document.createElement("button");
        btnEdit.classList.add("btn-ed");
        btnEdit.textContent = "Editar";

        btnEdit.addEventListener("click", () => {
            editarCard(cardapio);
        });

        // Botão excluir
        const deleB = document.createElement("button");
        deleB.classList.add("btn-exc");
        deleB.textContent = "Excluir";

        deleB.addEventListener("click", () => {
            excluirCard(cardapio.id);
        });

        botoes.appendChild(btnEdit);
        botoes.appendChild(deleB);

        item.appendChild(nome);
        item.appendChild(lista);
        item.appendChild(botoes);

        pnnCardapios.appendChild(item);
    });
}

// Carrega cardápios
async function carregarCardapios() {
    try {
        const resposta = await fetch("/api/cardapios", {
            credentials: "include"
        });

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os cardápios.");
        }

        const cardapios = await resposta.json();

        exibeCard(cardapios);

    } catch (erro) {
        console.error("Erro ao carregar cardápios:", erro);
    }
}

// Exclui cardápio
async function excluirCard(id) {
    const confirmar = window.confirm("Deseja excluir esse Cardápio?");

    if (!confirmar) {
        return;
    }

    try {
        const resposta = await fetch(`/api/cardapios/${id}`, {
            method: "DELETE",
            credentials: "include"
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(
                dados.erro || "Não foi possível excluir o cardápio."
            );
        }

        alert("Cardápio excluído com sucesso!");

        if (cardapioEditar === id) {
            cancelarEdicao();
        }

        await carregarCardapios();

    } catch (erro) {
        console.error("Erro ao excluir cardápio:", erro);
        alert(erro.message);
    }
}

carregarCardapios();
