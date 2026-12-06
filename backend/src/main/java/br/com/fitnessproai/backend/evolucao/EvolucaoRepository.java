package br.com.fitnessproai.backend.evolucao;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EvolucaoRepository extends JpaRepository<Evolucao, Long> {
    // Ordena pela data, da mais antiga para a mais recente (bom para gráficos)
    List<Evolucao> findByUsuarioIdOrderByDataRegistroAsc(Long usuarioId);
}