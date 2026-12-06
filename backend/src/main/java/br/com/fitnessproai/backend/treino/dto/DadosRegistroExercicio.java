package br.com.fitnessproai.backend.treino.dto;

public record DadosRegistroExercicio(
        Long exercicioId,
        Integer seriesFeitas,
        Integer repeticoesFeitas,
        Double cargaUsada
) {}