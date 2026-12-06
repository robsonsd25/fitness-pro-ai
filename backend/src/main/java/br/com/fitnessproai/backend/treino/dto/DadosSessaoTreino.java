package br.com.fitnessproai.backend.treino.dto;

import java.util.List;

public record DadosSessaoTreino(
        Long treinoId,
        List<DadosRegistroExercicio> registros
) {}