package br.com.fitnessproai.backend.treino.dto;

import java.time.LocalDateTime;
import java.util.List;

public record DadosListagemSessao(
        Long id,
        LocalDateTime dataHora,
        String nomeFicha,
        List<DadosListagemRegistro> registros
) {}