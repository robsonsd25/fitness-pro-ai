package br.com.fitnessproai.backend.treino.dto;

public record DadosListagemExercicioTreino(
        Long exercicioId, // <-- Adicionado aqui
        String nomeExercicio,
        Integer series,
        Integer repeticoes,
        Double carga
) {}