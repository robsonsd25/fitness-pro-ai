package br.com.fitnessproai.backend.exercicio.dto;

public record DadosCadastroExercicio(
        String nome, String grupoMuscular, String equipamento,
        String musculosSecundarios, String nivelDificuldade,
        String instrucoes, String errosComuns, String videoUrl
) {}