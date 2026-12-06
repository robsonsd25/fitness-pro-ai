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
    private String nome; // Ex: Supino Reto, Agachamento Livre

    @Column(nullable = false)
    private String grupoMuscular; // Ex: Peito, Pernas, Costas

    private String equipamento; // Ex: Halteres, Barra, Máquina
}