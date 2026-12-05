package br.com.fitnessproai.backend.usuario;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.security.core.userdetails.UserDetails;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    // Método para o Spring Security buscar o usuário pelo email na hora do login
    UserDetails findByEmail(String email);
}