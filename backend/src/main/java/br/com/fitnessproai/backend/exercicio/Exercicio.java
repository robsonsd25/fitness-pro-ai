package br.com.fitnessproai.backend.exercicio;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "exercicios")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
public class Exercicio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nome;

    @Column(nullable = false)
    private String grupoMuscular;

    private String equipamento;

    // NOVOS CAMPOS
    @Column(length = 500)
    private String musculosSecundarios;

    private String nivelDificuldade; // INICIANTE, INTERMEDIARIO, AVANCADO

    @Column(length = 2000)
    private String instrucoes;

    @Column(length = 1000)
    private String errosComuns;

    @Column(length = 500)
    private String videoUrl; // Link do YouTube ou GIF
}