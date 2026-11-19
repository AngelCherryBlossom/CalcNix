const cNome = document.getElementById("nomeAlimento"); // nome
const cPeso = document.getElementById("inputpeso"); // Peso
const cCusto = document.getElementById("inputpreco"); // preço
const cCaloria = document.getElementById("inputcalorias");  // calorias
const cImage = document.querySelector('.inputFoto input[type="file"]'); //imagem

const preFoto = document.querySelector(".preview");
const labelFoto = document.querySelector(".inputFoto");

cImage.addEventListener("change", () => {
    const arquivo = cImage.files[0];

    if (!arquivo) return;

    if (!arquivo.type.startsWith("image/")) {
        alert("Selecione um arquivo tipo imagem.");
        cImage.value = "";
        return;
    }

    preFoto.src = URL.createObjectURL(arquivo);
    preFoto.classList.add("ativa");
    labelFoto.classList.add("temImagem");
});

const cadastrarBtn = document.querySelector(".novoAlimento .btn"); //botão
const listaProdu = document.querySelector(".placeAlimentos"); //lista 

cadastrarBtn.addEventListener("click", async () => {
    const nome = cNome.value.trim();
    const peso = cPeso.value.trim();
    const custo = cCusto.value;
    const caloria = cCaloria.value;
    const arquivo = cImage.files[0];

    if (!nome || !peso || custo === "" || caloria === "" || !arquivo) {
        alert("Preencha todos os campos.")
        return;
    }

    try {
        let imageI = ""; 

        if (arquivo) {
            imageI = await new Promise((resolve, rejec) => {
                const leitor = new FileReader();

                leitor.onload = ()  => resolve(leitor.result);
                leitor.onerror = () => rejec(leitor.error);

                leitor.readAsDataURL(arquivo);
            });
        }

        const resposta = await fetch("/api/produtos", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                nome,
                peso,
                custo,
                caloria,
                image: imageI
            })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            alert(dados.erro || "Não foi possível cadastrar o produto.");
            return;
        }

        console.log("Produto cadastrado com sucesso!");

        const msg = document.createElement("div");
        msg.textContent = "Produto cadastrado com sucesso!";
        msg.classList.add("mens-sucesso");

        document.body.appendChild(msg);   
        
        setTimeout(() =>{
            msg.remove();
        }, 700);

        cNome.value = "";
        cPeso.value = "";
        cCusto.value = "";
        cCaloria.value = "";
        cImage.value = "";
        preFoto.src = "";
        preFoto.classList.remove("ativa");
        labelFoto.classList.remove("temImagem");

        await carregarPro();

    } catch (erro) {
        console.error("Erro ao cadastrar produto:", erro);
        alert("Sem conexão com o servidor");
    }
});

function exibePro(produtos) {
    listaProdu.querySelectorAll(".produto-item").forEach(item => {
        item.remove();
    });

    const model = document.getElementById("modelProd");

    produtos.forEach(produto => {
        const copia = model.content.cloneNode(true);

        copia.querySelector(".produto-nome").textContent = produto.nome;
        copia.querySelector(".produto-peso").textContent = `Peso: ${produto.peso}`;
        copia.querySelector(".produto-custo").textContent = `Custo: R$ ${Number(produto.custo).toFixed(2)}`;
        copia.querySelector(".produto-caloria").textContent = `Caloria: ${Number(produto.caloria)}`;
        const img = copia.querySelector(".produto-imagem");

        const delBtn = copia.querySelector("#deleteI");

        if (produto.image) {
            img.src = produto.image;
            img.hidden = false;
        }

        delBtn.addEventListener("click", () => {
            excluirProd(produto.id);
        });

        listaProdu.appendChild(copia);
    });
}

async function carregarPro() {
    try {
        const resposta = await fetch("/api/produtos", {
            credentials: "include"
        });

        if (!resposta.ok) {
            throw new Error("Falha ao carregar produtos.");
        }

        const produtos = await resposta.json();
        exibePro(produtos);

    } catch (erro) {
        console.error("Erro ao carregar produtos:", erro);
    }
}

async function excluirProd(id) {
    const confirmar = window.confirm("Deseja excluir esse produto?");

    if (!confirmar) {
        return;
    }

    try {
        const resposta = await fetch(`/api/produtos/${id}`, {
            method: "DELETE",
            credentials: "include"
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.erro || "Não foi possível excluir o produto.");
        }

        alert("Produto excluído com sucesso!");

        await carregarPro();

    } catch (erro) {
        console.error("Erro ao excluir produto:", erro);
        alert(erro.message);
    }
}

carregarPro();