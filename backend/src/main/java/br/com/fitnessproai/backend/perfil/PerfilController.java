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
        // 1. Pega o usuário logado a partir do Token JWT
        var usuarioLogado = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        // 2. Verifica se ele já tem um perfil (para atualizar em vez de criar outro)
        Perfil perfil = perfilRepository.findByUsuarioId(usuarioLogado.getId())
                .orElse(new Perfil());

        // 3. Atualiza os dados
        perfil.setUsuario(usuarioLogado);
        perfil.setPesoAtual(dados.pesoAtual());
        perfil.setAltura(dados.altura());
        perfil.setIdade(dados.idade());
        perfil.setObjetivo(dados.objetivo());
        perfil.setExperiencia(dados.experiencia());

        // 4. Salva no banco
        perfilRepository.save(perfil);

        return ResponseEntity.ok("Perfil salvo com sucesso!");
    }
}