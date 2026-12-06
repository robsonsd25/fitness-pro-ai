package br.com.fitnessproai.backend.usuario;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/me")
public class UsuarioController {

    @GetMapping
    public ResponseEntity obterPerfil() {
        var usuario = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        Map<String, Object> dados = new HashMap<>();
        dados.put("id", usuario.getId());
        dados.put("nome", usuario.getNome());
        dados.put("email", usuario.getEmail());

        return ResponseEntity.ok(dados);
    }
}