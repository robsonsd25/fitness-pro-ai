package br.com.fitnessproai.backend.corrida;

import br.com.fitnessproai.backend.usuario.Usuario;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "corridas")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
public class Corrida {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String tipoAtividade; // CORRIDA, BICICLETA, ESTEIRA
    private Double distancia;
    private Integer tempoSegundos;
    private String pace;
    private Integer calorias;
    private LocalDateTime dataHora;

    @Column(columnDefinition = "TEXT")
    private String rotaJson; // Para salvar o traçado do mapa (opcional por enquanto)

    @ManyToOne
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;
}