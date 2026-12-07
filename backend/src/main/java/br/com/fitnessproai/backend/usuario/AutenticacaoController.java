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
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PostMapping("/login")
    public ResponseEntity efetuarLogin(@RequestBody @Valid DadosAutenticacao dados) {
        var authenticationToken = new UsernamePasswordAuthenticationToken(dados.email(), dados.senha());
        var authentication = manager.authenticate(authenticationToken);
        var tokenJWT = tokenService.gerarToken((Usuario) authentication.getPrincipal());
        return ResponseEntity.ok(new DadosTokenJWT(tokenJWT));
    }

    @PostMapping("/register")
    public ResponseEntity cadastrar(@RequestBody @Valid DadosCadastroUsuario dados) {
        if (usuarioRepository.findByEmail(dados.email()) != null) {
            return ResponseEntity.badRequest().body("E-mail já cadastrado.");
        }

        String senhaCriptografada = passwordEncoder.encode(dados.senha());

        // O construtor agora tem 5 argumentos por causa do campo 'role'
        Usuario novoUsuario = new Usuario(null, dados.nome(), dados.email(), senhaCriptografada, "USER");

        usuarioRepository.save(novoUsuario);

        return ResponseEntity.ok("Usuário cadastrado com sucesso!");
    }
}