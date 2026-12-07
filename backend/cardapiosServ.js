
const pool = require("../db");
const express = require("express");
const crypto = require("crypto");

function formatName(nome) {
    return nome
        .trim()
        .toLocaleLowerCase("pt-BR")
        .replace(/(^|[\s-])(\p{L})/gu, (match, separador, letra) =>
            separador + letra.toLocaleUpperCase("pt-BR")
        );
}

module.exports = function (exigirLogin) {
    const router = express.Router();

    // Buscar cardápios
    router.get("/", exigirLogin, async (req, res) => {
        try {
            const result = await pool.query(
                `SELECT
                    id,
                    usuario_id AS "usuarioId",
                    nome,
                    pratos
                FROM cardapios
                WHERE usuario_id = $1`,
                [req.session.usuario.id]
            );

            res.status(200).json(result.rows);
        } catch (error) {
            console.error("Erro ao buscar cardápio:", error);

            res.status(500).json({
                erro: "Erro ao buscar cardápios."
            });
        }
    });

    // Criar cardápio
    router.post("/", exigirLogin, async (req, res) => {
        try {
            const { nome, pratos } = req.body;

            if (
                typeof nome !== "string" ||
                !nome.trim()
            ) {
                return res.status(400).json({
                    erro: "Preencha todos os dados corretamente"
                });
            }

            if (!Array.isArray(pratos) || pratos.length === 0) {
                return res.status(400).json({
                    erro: "Adicione ao menos um prato."
                });
            }

            const newCard = {
                id: crypto.randomUUID(),
                usuarioId: req.session.usuario.id,
                nome: formatName(nome),
                pratos: pratos.map(prato => ({
                    id: prato.id,
                    nome: prato.nome,
                    porcoes: prato.porcoes,
                    calorias: prato.calorias,
                    valorFinal: Number(prato.valorFinal)
                }))
            };

            await pool.query(
                `INSERT INTO cardapios
                    (id, usuario_id, nome, pratos)
                VALUES ($1, $2, $3, $4)`,
                [
                    newCard.id,
                    newCard.usuarioId,
                    newCard.nome,
                    JSON.stringify(newCard.pratos)
                ]
            );

            res.status(201).json({
                cardapios: newCard
            });

        } catch (error) {
            console.error("Erro ao registrar cardápio:", error);

            res.status(500).json({
                erro: "Não foi possível cadastra o cardápio."
            });
        }
    });

    // Editar cardápio
    router.put("/:id", exigirLogin, async (req, res) => {
        try {
            const { id } = req.params;
            const { nome, pratos } = req.body;

            if (
                typeof nome !== "string" ||
                !nome.trim()
            ) {
                return res.status(400).json({
                    erro: "Preencha todos os dados corretamente."
                });
            }

            if (!Array.isArray(pratos) || pratos.length === 0) {
                return res.status(400).json({
                    erro: "Adicione ao menos um prato."
                });
            }

            const pratosFormatados = pratos.map(prato => ({
                id: prato.id,
                nome: prato.nome,
                porcoes: prato.porcoes,
                calorias: prato.calorias,
                valorFinal: Number(prato.valorFinal)
            }));

            const result = await pool.query(
                `UPDATE cardapios
                SET nome = $1,
                    pratos = $2
                WHERE id = $3 AND usuario_id = $4
                RETURNING id, usuario_id AS "usuarioId", nome, pratos`,
                [
                    formatName(nome),
                    JSON.stringify(pratosFormatados),
                    id,
                    req.session.usuario.id
                ]
            );

            if (result.rowCount === 0) {
                return res.status(404).json({
                    erro: "Cardápio não encontrado."
                });
            }

            res.status(200).json({
                msg: "Cardápio atualizado com sucesso.",
                cardapios: result.rows[0]
            });

        } catch (error) {
            console.error("Erro ao atualizar cardápio:", error);

            res.status(500).json({
                erro: "Não foi possível atualizar o cardápio."
            });
        }
    });

    // Excluir cardápio
    router.delete("/:id", exigirLogin, async (req, res) => {
        try {
            const { id } = req.params;

            const result = await pool.query(
                `DELETE FROM cardapios
                WHERE id = $1 AND usuario_id = $2
                RETURNING id`,
                [id, req.session.usuario.id]
            );

            if (result.rowCount === 0) {
                return res.status(404).json({
                    erro: "Cardápio não encontrado."
                });
            }

            res.status(200).json({
                msg: "Cardápio excluído com sucesso."
            });

        } catch (error) {
            console.error("Erro ao excluir cardápio:", error);

            res.status(500).json({
                erro: "Não foi possível excluir o cardápio."
            });
        }
    });

    return router;
};
