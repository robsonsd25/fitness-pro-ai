package br.com.fitnessproai.backend.perfil;

import br.com.fitnessproai.backend.usuario.Usuario;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "perfis")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
public class Perfil {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Relacionamento 1 para 1 com Usuário
    @OneToOne
    @JoinColumn(name = "usuario_id", referencedColumnName = "id", nullable = false)
    private Usuario usuario;

    private Double pesoAtual;
    private Double altura;
    private Integer idade;

    private String objetivo; // "EMAGRECER", "GANHAR_MASSA", "MANTER"
    private String experiencia; // "INICIANTE", "INTERMEDIARIO", "AVANCADO"
}