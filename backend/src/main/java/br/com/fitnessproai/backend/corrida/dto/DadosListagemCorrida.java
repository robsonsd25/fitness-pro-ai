package br.com.fitnessproai.backend.corrida.dto;

import java.time.LocalDateTime;

public record DadosListagemCorrida(
        Long id,
        String tipoAtividade,
        Double distancia,
        Integer tempoSegundos,
        String pace,
        Integer calorias,
        LocalDateTime dataHora
) {}