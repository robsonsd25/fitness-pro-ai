package br.com.fitnessproai.backend.corrida;

import br.com.fitnessproai.backend.corrida.dto.DadosCadastroCorrida;
import br.com.fitnessproai.backend.corrida.dto.DadosListagemCorrida;
import br.com.fitnessproai.backend.usuario.Usuario;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/corridas")
public class CorridaController {

    @Autowired
    private CorridaRepository repository;

    @PostMapping
    public ResponseEntity salvar(@RequestBody DadosCadastroCorrida dados) {
        var usuarioLogado = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        Corrida corrida = new Corrida();
        corrida.setUsuario(usuarioLogado);
        corrida.setTipoAtividade(dados.tipoAtividade());
        corrida.setDistancia(dados.distancia());
        corrida.setTempoSegundos(dados.tempoSegundos());
        corrida.setPace(dados.pace());
        corrida.setCalorias(dados.calorias());
        corrida.setDataHora(LocalDateTime.now());

        repository.save(corrida);
        return ResponseEntity.ok("Corrida salva com sucesso!");
    }

    @GetMapping
    public ResponseEntity listar() {
        var usuarioLogado = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        var corridas = repository.findByUsuarioIdOrderByDataHoraDesc(usuarioLogado.getId())
                .stream().map(c -> new DadosListagemCorrida(
                        c.getId(), c.getTipoAtividade(), c.getDistancia(),
                        c.getTempoSegundos(), c.getPace(), c.getCalorias(), c.getDataHora()
                )).toList();

        return ResponseEntity.ok(corridas);
    }
}