package br.com.fitnessproai.backend.ia.dto;

public record DadosAnaliseRefeicao(
        String nome,
        Double calorias,
        Double proteinas,
        Double carboidratos,
        Double gorduras
) {}