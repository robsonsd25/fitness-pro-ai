package br.com.fitnessproai.backend.treino.dto;

import java.util.List;

public record DadosListagemTreino(
        Long id,
        String nomeFicha,
        List<DadosListagemExercicioTreino> exercicios
) {}