
const areaChoosen = document.querySelector(".selectAlimento");
const btnCalcul = document.getElementById("calcular");

let aliChoosen = [];

function normalizarNome(nome) {
    return nome
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

// Verificar se o alimento já foi escolhido
function aChoosed(produto) {
    return aliChoosen.some(alimento =>
        normalizarNome(alimento.nome) === normalizarNome(produto.nome)
    );
}

// Adicionar alimento à lista de escolhidos
function addAlimento(produto) {
    if (aChoosed(produto)) {
        return;
    }

    produto.pesoGramas = 100;

    aliChoosen.push(produto);

    const item = document.createElement("div");
    item.classList.add("ingrediente-escolhido");

    const btns = document.createElement("div");
    btns.classList.add("botoes-choosed");

    const nome = document.createElement("span");
    nome.textContent = produto.nome;

    const inputPe = document.createElement("input");
    inputPe.type = "number";
    inputPe.min = "0";
    inputPe.step = "10";
    inputPe.value = produto.pesoGramas;
    inputPe.classList.add("input-peso");

    const uni = document.createElement("span");
    uni.textContent = "g";

    const btnMe = document.createElement("button");
    btnMe.textContent = "-";
    btnMe.type = "button";
    btnMe.classList.add("btn-less");

    const btnMa = document.createElement("button");
    btnMa.textContent = "+";
    btnMa.type = "button";
    btnMa.classList.add("btn-more");

    const delB = document.createElement("button");
    delB.textContent = "Excluir";
    delB.type = "button";
    delB.classList.add("btn-ex");

    delB.addEventListener("click", evento => {
        evento.stopPropagation();
        
        aliChoosen = aliChoosen.filter(alimento => 
            alimento.id !== produto.id
        );
        item.remove();

        showLista(btnBusca.value);
    });

    inputPe.addEventListener("input", () => {
        produto.pesoGramas = Number(inputPe.value);
    });

    btnMa.addEventListener("click", () => {
        produto.pesoGramas += 1;
        inputPe.value = produto.pesoGramas;
    });

    btnMe.addEventListener("click", () => {
        produto.pesoGramas = Math.max(
            0,
            produto.pesoGramas - 1
        );

        inputPe.value = produto.pesoGramas;
    });
    
    btns.appendChild(btnMe);
    btns.appendChild(inputPe);
    btns.appendChild(uni);
    btns.appendChild(btnMa);
    btns.appendChild(delB);

    item.appendChild(nome);
    item.appendChild(btns);

    areaChoosen.appendChild(item);
}


// Limpar a calculadora
function cleanCalc() {
    areaChoosen.innerHTML = "";
    aliChoosen = [];

    document.getElementById("nomePrato").value = "";
    document.getElementById("porcoes").value = "";
    document.getElementById("lucro").value = "";
    document.getElementById("custoM").value = "";
}

// Calcular e cadastrar o prato
btnCalcul.addEventListener("click", async () => {
    const nome = document.getElementById("nomePrato").value.trim();
    const porcoes = Number(document.getElementById("porcoes").value);
    const lucro = Number(document.getElementById("lucro").value);
    const custoF = Number(document.getElementById("custoM").value);

    if (!nome) {
        alert("Digite o nome do prato.");
        return;
    }

    if (aliChoosen.length === 0) {
        alert("Adicione ao menos um alimento.");
        return;
    }

    if (porcoes < 1 || !Number.isInteger(porcoes)) {
        alert("Ao menos 1 porção inteira.");
        return;
    }

    if (lucro <= 0 || !Number.isFinite(lucro)) {
        alert("Informe valores válidos.");
        return;
    }

    if (!Number.isFinite(custoF) || custoF < 0) {
        alert("Informe um valor válido para o custo fixo.");
        return;
    }

    const pesoInv = aliChoosen.some(alimento =>
        !Number.isFinite(Number(alimento.pesoGramas)) ||
        Number(alimento.pesoGramas) <= 0
    );

    if (pesoInv) {
        alert("Todos os ingredientes precisam ter um peso maior que 0")
    }

    const custVar = await calcCusto(aliChoosen);
    const calorias = calcCalorias(aliChoosen);

    await inflaCarre;

    if (percentInfla === null || !Number.isFinite(percentInfla)) {
        alert("Não foi possível consultar o INPC. Tente novamente.");
        return;
    }

    const custoTaxa = custoF * (1 + percentInfla / 100);

    const result = calcLucro(custVar, lucro);

    const pontoEqui = pontoEquilibrio(
        custoF,
        result.custoVar,
        result.custoServ,
        result.valorPra
    );

    if (pontoEqui === null) {
        return;
    }
    
    const mediaD = pontoEqui / 30;
    
    console.log(`Ponto de equilíbrio: ${pontoEqui} unidades`);

    // Exibir o resultado do prato
    document.getElementById("valorPratoRe").textContent =
        `R$ ${result.valorPra.toFixed(2).replace(".", ",")}`;

    document.getElementById("nomePratoRe").textContent = nome;


    document.getElementById("pontEq").textContent =
        `Ponto de equilíbrio: ${pontoEqui} pratos | ` + 
        `Média de vendas diárias: ${mediaD.toFixed(2).replace(".", ",")} pratos`;

    document.getElementById("resultado").style.display = "block";

    // Dados do prato que serão enviados ao servidor
    const prato = {
        nome: nome,
        porcoes: porcoes,
        lucro: lucro,
        alimentos: aliChoosen,
        calorias: calorias,
        valorFinal: result.valorPra
    };

    try {
        const answer = await fetch("/api/pratos", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify(prato)
        });

        const dados = await answer.json();

        if (!answer.ok) {
            throw new Error(dados.erro || "Erro ao salvar o prato.");
        }

        console.log("Prato cadastrado com sucesso!");

        const msg = document.createElement("div");
        msg.textContent = "Prato cadastrado com sucesso!";
        msg.classList.add("mens-sucesso");

        document.body.appendChild(msg);   
        
        setTimeout(() =>{
            msg.remove();
        }, 700);

        cleanCalc();

    } catch (erro) {
        console.error("Erro ao salvar prato:", erro);
        alert(erro.message);
    }
});
