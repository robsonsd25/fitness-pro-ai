package br.com.fitnessproai.backend.evolucao.dto;

import java.time.LocalDate;

public record DadosListagemEvolucao(
        Long id,
        LocalDate dataRegistro,
        Double peso,
        Double braco,
        Double peito,
        Double cintura
) {}