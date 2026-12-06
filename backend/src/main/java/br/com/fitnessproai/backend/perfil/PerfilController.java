package br.com.fitnessproai.backend.perfil;

import br.com.fitnessproai.backend.perfil.dto.DadosPerfil;
import br.com.fitnessproai.backend.usuario.Usuario;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/perfil")
public class PerfilController {

    @Autowired
    private PerfilRepository perfilRepository;

    @PostMapping
    public ResponseEntity salvarPerfil(@RequestBody DadosPerfil dados) {
        var usuarioLogado = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        Perfil perfil = perfilRepository.findByUsuarioId(usuarioLogado.getId())
                .orElse(new Perfil());

        perfil.setUsuario(usuarioLogado);
        perfil.setPesoAtual(dados.pesoAtual());
        perfil.setAltura(dados.altura());
        perfil.setIdade(dados.idade());
        perfil.setObjetivo(dados.objetivo());
        perfil.setExperiencia(dados.experiencia());

        perfilRepository.save(perfil);
        return ResponseEntity.ok("Perfil salvo com sucesso!");
    }

    // NOVO MÉTODO GET: Para o React buscar a altura
    @GetMapping
    public ResponseEntity obterPerfil() {
        var usuarioLogado = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        var perfilOpt = perfilRepository.findByUsuarioId(usuarioLogado.getId());

        if (perfilOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(perfilOpt.get());
    }
}