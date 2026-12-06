package br.com.fitnessproai.backend.treino.dto;

import java.util.List;

public record DadosCadastroTreino(
        String nomeFicha,
        List<DadosCadastroExercicioTreino> exercicios
) {}