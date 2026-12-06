package br.com.fitnessproai.backend.perfil.dto;

public record DadosPerfil(
        Double pesoAtual,
        Double altura,
        Integer idade,
        String objetivo,
        String experiencia
) {}