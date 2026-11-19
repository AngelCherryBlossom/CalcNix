
async function calcCusto(alimentos) {
    await inflaCarre;

    if (percentInfla === null || !Number.isFinite(percentInfla)) {
        throw new Error("Não foi possível consultar o INPC");
        
    }

    let custoVar = 0;

    alimentos.forEach(alimento => {
        const custoOr = Number(alimento.custo);
        const pesoG = Number(alimento.pesoGramas);

        if (!Number.isFinite(pesoG) || pesoG <= 0) {
            throw new Error("Peso inválido nos ingredientes.");
        }

        // const custoKg = Number(alimento.custo);

        const custAtu = simReajuste(custoOr, percentInfla);
        // Calcula o custo proporcional ao peso utilizado
        const custoAli = custAtu * (pesoG / 1000);

        custoVar += custoAli;

        console.log(`${alimento.nome}: R$ ${custoAli.toFixed(2)}`);
        console.log(`Custo original/kg: R$ ${custoOr.toFixed(2)}`);
        console.log(`Custo atualizado/kg: R$ ${custAtu.toFixed(2)}`);
    });

    console.log(`Custo variável total: R$ ${custoVar.toFixed(2)}`);

    return custoVar;
}

function calcLucro(custoVar, margem) {
    const custoServ = custoVar * 0.65;
    const baselucro = custoVar * 1.65;
    const lucro = baselucro * (margem / 100);

    const valorPra = baselucro + lucro;

    console.log(`Custo do ingrediente atualizado: R$ ${custoVar.toFixed(2)}`);
    console.log(`Custo com serviço (60%): R$ ${baselucro.toFixed(2)}`);
    console.log(`Lucro: R$ ${lucro.toFixed(2)}`);
    console.log(`Valor do prato: R$ ${valorPra.toFixed(2)}`);

    return {
        custoVar,
        custoServ,
        baselucro,
        valorPra,
        lucro
    };
}

function pontoEquilibrio(cFixo, cVar, cServico, vPrato) {
    const margemCont = vPrato - cVar - cServico;

    if (margemCont <= 0) {
        alert("Valor de venda não cobre os custos variáveis.");
        return null;
    }

    const pEqui = cFixo / margemCont;

    return Math.ceil(pEqui);
}

function calcCalorias(alimentos) {
    let calTotal = 0;

    alimentos.forEach(alimento => {
        const calKg = Number(alimento.caloria);
        const pesoG = Number(alimento.pesoGramas);

        const caloriasAli = (calKg * pesoG) / 1000;

        calTotal += caloriasAli;

        console.log(
            `${alimento.nome}: ${caloriasAli.toFixed(2)} kcal`
        );
    });
    console.log(`Calorias totais: ${calTotal.toFixed(2)} kcal`);

    return calTotal;
}