package br.com.fitnessproai.backend.nutricao;

import br.com.fitnessproai.backend.perfil.Perfil;
import br.com.fitnessproai.backend.perfil.PerfilRepository;
import br.com.fitnessproai.backend.usuario.Usuario;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/nutricao")
public class NutricaoController {

    @Autowired
    private CalculadoraService calculadoraService;

    @Autowired
    private PerfilRepository perfilRepository;

    @GetMapping("/metas")
    public ResponseEntity calcularMinhasMetas() {
        var usuarioLogado = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        var perfilOpt = perfilRepository.findByUsuarioId(usuarioLogado.getId());
        if (perfilOpt.isEmpty()) {
            return ResponseEntity.badRequest().body("Usuário precisa preencher o Perfil Físico primeiro.");
        }

        Map<String, Double> metas = calculadoraService.calcularMacros(perfilOpt.get());
        return ResponseEntity.ok(metas);
    }
}