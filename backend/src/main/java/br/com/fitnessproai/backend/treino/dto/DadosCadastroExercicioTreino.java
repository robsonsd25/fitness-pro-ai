package br.com.fitnessproai.backend.treino.dto;

public record DadosCadastroExercicioTreino(
        Long exercicioId,
        Integer series,
        Integer repeticoes,
        Double carga
) {}