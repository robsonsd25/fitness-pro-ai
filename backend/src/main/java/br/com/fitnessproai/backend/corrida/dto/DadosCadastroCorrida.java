package br.com.fitnessproai.backend.corrida.dto;

public record DadosCadastroCorrida(
        String tipoAtividade,
        Double distancia,
        Integer tempoSegundos,
        String pace,
        Integer calorias
) {}