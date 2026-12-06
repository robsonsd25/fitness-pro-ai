package br.com.fitnessproai.backend.evolucao;

import br.com.fitnessproai.backend.evolucao.dto.DadosCadastroEvolucao;
import br.com.fitnessproai.backend.evolucao.dto.DadosListagemEvolucao;
import br.com.fitnessproai.backend.usuario.Usuario;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/evolucao")
public class EvolucaoController {

    @Autowired
    private EvolucaoRepository repository;

    @PostMapping
    public ResponseEntity registrar(@RequestBody DadosCadastroEvolucao dados) {
        var usuarioLogado = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        Evolucao evolucao = new Evolucao();
        evolucao.setUsuario(usuarioLogado);
        evolucao.setDataRegistro(LocalDate.now());
        evolucao.setPeso(dados.peso());
        evolucao.setBraco(dados.braco());
        evolucao.setPeito(dados.peito());
        evolucao.setCintura(dados.cintura());

        repository.save(evolucao);
        return ResponseEntity.ok("Evolução registrada com sucesso!");
    }

    @GetMapping
    public ResponseEntity listar() {
        var usuarioLogado = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        var lista = repository.findByUsuarioIdOrderByDataRegistroAsc(usuarioLogado.getId())
                .stream().map(evo -> new DadosListagemEvolucao(
                        evo.getId(),
                        evo.getDataRegistro(),
                        evo.getPeso(),
                        evo.getBraco(),
                        evo.getPeito(),
                        evo.getCintura()
                )).toList();

        return ResponseEntity.ok(lista);
    }
}