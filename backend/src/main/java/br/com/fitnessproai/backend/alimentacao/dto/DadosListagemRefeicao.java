package br.com.fitnessproai.backend.alimentacao.dto;

public record DadosListagemRefeicao(
        Long id,
        String nomeAlimento,
        Double quantidadeGramas,
        Double calorias,
        Double proteinas,
        Double carboidratos,
        Double gorduras
) {}