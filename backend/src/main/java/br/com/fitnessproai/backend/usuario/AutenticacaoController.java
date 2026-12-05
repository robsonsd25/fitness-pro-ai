package br.com.fitnessproai.backend.usuario;

import br.com.fitnessproai.backend.security.TokenService;
import br.com.fitnessproai.backend.usuario.dto.DadosAutenticacao;
import br.com.fitnessproai.backend.usuario.dto.DadosCadastroUsuario;
import br.com.fitnessproai.backend.usuario.dto.DadosTokenJWT;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AutenticacaoController {

    @Autowired
    private AuthenticationManager manager;

    @Autowired
    private TokenService tokenService;

    @Autowired
    private UsuarioRepository usuarioRepository; // Para salvar o novo usuário

    @Autowired
    private PasswordEncoder passwordEncoder; // Para criptografar a senha

    @PostMapping("/login")
    public ResponseEntity efetuarLogin(@RequestBody @Valid DadosAutenticacao dados) {
        var authenticationToken = new UsernamePasswordAuthenticationToken(dados.email(), dados.senha());
        var authentication = manager.authenticate(authenticationToken);
        var tokenJWT = tokenService.gerarToken((Usuario) authentication.getPrincipal());
        return ResponseEntity.ok(new DadosTokenJWT(tokenJWT));
    }

    @PostMapping("/register")
    public ResponseEntity cadastrar(@RequestBody @Valid DadosCadastroUsuario dados) {
        // 1. Verifica se o e-mail já existe no banco
        if (usuarioRepository.findByEmail(dados.email()) != null) {
            return ResponseEntity.badRequest().body("E-mail já cadastrado.");
        }

        // 2. Criptografa a senha
        String senhaCriptografada = passwordEncoder.encode(dados.senha());

        // 3. Salva o novo usuário
        Usuario novoUsuario = new Usuario(null, dados.nome(), dados.email(), senhaCriptografada);
        usuarioRepository.save(novoUsuario);

        return ResponseEntity.ok("Usuário cadastrado com sucesso!");
    }
}