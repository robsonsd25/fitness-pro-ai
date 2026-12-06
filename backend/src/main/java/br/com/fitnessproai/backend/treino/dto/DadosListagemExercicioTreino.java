package br.com.fitnessproai.backend.treino.dto;

public record DadosListagemExercicioTreino(
        String nomeExercicio,
        Integer series,
        Integer repeticoes,
        Double carga
) {}