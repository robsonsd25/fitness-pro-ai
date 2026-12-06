package br.com.fitnessproai.backend.alimentacao;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "alimentos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
public class Alimento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nome;

    private Double caloriasPor100g;
    private Double proteinasPor100g;
    private Double carboidratosPor100g;
    private Double gordurasPor100g;
}