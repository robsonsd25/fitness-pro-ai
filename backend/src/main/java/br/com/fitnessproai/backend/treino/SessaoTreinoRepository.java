package br.com.fitnessproai.backend.treino;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SessaoTreinoRepository extends JpaRepository<SessaoTreino, Long> {
    List<SessaoTreino> findByUsuarioIdOrderByDataHoraDesc(Long usuarioId);
}