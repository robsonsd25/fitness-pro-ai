package br.com.fitnessproai.backend.suplemento;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "suplementos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
public class Suplemento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nome;

    @Column(nullable = false, length = 1000)
    private String finalidade; // Para que serve

    @Column(nullable = false)
    private String doseEstudada; // Ex: 3g a 5g por dia

    @Column(nullable = false, length = 1000)
    private String cuidados; // Contraindicações e avisos
}