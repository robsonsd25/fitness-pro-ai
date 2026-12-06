package br.com.fitnessproai.backend.alimentacao;

import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface RegistroAlimentarRepository extends JpaRepository<RegistroAlimentar, Long> {
    List<RegistroAlimentar> findByUsuarioIdAndData(Long usuarioId, LocalDate data);
}