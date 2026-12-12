package br.com.fitnessproai.backend.treino;

import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "fichas_prontas")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
public class FichaPronta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nome;
    private String nivel; // INICIANTE, INTERMEDIARIO, AVANCADO
    private String objetivo; // HIPERTROFIA, EMAGRECIMENTO, FORCA

    @OneToMany(mappedBy = "fichaPronta", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<FichaProntaExercicio> exercicios = new ArrayList<>();
}