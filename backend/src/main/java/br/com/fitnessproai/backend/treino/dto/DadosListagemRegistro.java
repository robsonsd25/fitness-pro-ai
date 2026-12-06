package br.com.fitnessproai.backend.treino.dto;

public record DadosListagemRegistro(
        String nomeExercicio,
        Integer seriesFeitas,
        Integer repeticoesFeitas,
        Double cargaUsada
) {}