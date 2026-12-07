package br.com.fitnessproai.backend.usuario.admin;

import br.com.fitnessproai.backend.exercicio.ExercicioRepository;
import br.com.fitnessproai.backend.usuario.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private ExercicioRepository exercicioRepository;

    @GetMapping("/stats")
    public ResponseEntity obterEstatisticas() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsuarios", usuarioRepository.count());
        stats.put("totalExercicios", exercicioRepository.count());
        return ResponseEntity.ok(stats);
    }
}