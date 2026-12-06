package br.com.fitnessproai.backend.perfil;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PerfilRepository extends JpaRepository<Perfil, Long> {
    // Método para buscar o perfil pelo ID do usuário
    Optional<Perfil> findByUsuarioId(Long usuarioId);
}