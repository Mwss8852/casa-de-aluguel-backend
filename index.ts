import express from "express";
import cors from "cors";
import { prisma } from "./lib/prisma.js";

const app = express();
const PORT = 3333;

app.use(cors());
app.use(express.json());

/* =========================
   ROTAS RESERVAS
========================= */

// listar reservas
app.get("/reservas", async (req, res) => {
  const reservas = await prisma.reserva.findMany();
  res.json(reservas);
});

// criar reserva
app.post("/reservas", async (req, res) => {
  const { nome, dataInicio, dataFim, total } = req.body;

  // valida conflito de datas
  const inicio = new Date(dataInicio);
const fim = new Date(dataFim);

const conflito = await prisma.reserva.findFirst({
  where: {
    dataInicio: { lte: fim },
    dataFim: { gte: inicio },
  },
});


  if (conflito) {
    return res.status(409).json({ error: "Conflito de reserva" });
  }

  const reserva = await prisma.reserva.create({
    data: {
      nome,
      dataInicio: new Date(dataInicio),
      dataFim: new Date(dataFim),
      total,
    },
  });

  res.status(201).json(reserva);
});

// deletar reserva
app.delete("/reservas/:id", async (req, res) => {
  const id = Number(req.params.id);

  await prisma.reserva.delete({
    where: { id },
  });

  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`🔥 Backend rodando em http://localhost:${PORT}`);
});
