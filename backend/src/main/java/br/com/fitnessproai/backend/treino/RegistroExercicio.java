package br.com.fitnessproai.backend.treino;

import br.com.fitnessproai.backend.exercicio.Exercicio;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "registros_exercicios")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
public class RegistroExercicio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "sessao_treino_id", nullable = false)
    private SessaoTreino sessaoTreino;

    @ManyToOne
    @JoinColumn(name = "exercicio_id", nullable = false)
    private Exercicio exercicio;

    private Integer seriesFeitas;
    private Integer repeticoesFeitas;
    private Double cargaUsada;
}