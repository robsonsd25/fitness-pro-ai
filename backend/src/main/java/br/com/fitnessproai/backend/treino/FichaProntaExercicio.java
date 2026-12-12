package br.com.fitnessproai.backend.treino;

import br.com.fitnessproai.backend.exercicio.Exercicio;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "fichas_prontas_exercicios")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
public class FichaProntaExercicio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "ficha_pronta_id", nullable = false)
    private FichaPronta fichaPronta;

    @ManyToOne
    @JoinColumn(name = "exercicio_id", nullable = false)
    private Exercicio exercicio;

    private Integer series;
    private Integer repeticoes;
}