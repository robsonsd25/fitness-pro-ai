package br.com.fitnessproai.backend.corrida;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CorridaRepository extends JpaRepository<Corrida, Long> {
    List<Corrida> findByUsuarioIdOrderByDataHoraDesc(Long usuarioId);
}