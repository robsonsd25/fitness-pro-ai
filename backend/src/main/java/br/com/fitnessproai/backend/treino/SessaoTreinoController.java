package br.com.fitnessproai.backend.treino;

import br.com.fitnessproai.backend.exercicio.ExercicioRepository;
import br.com.fitnessproai.backend.treino.dto.DadosSessaoTreino;
import br.com.fitnessproai.backend.usuario.Usuario;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/sessoes")
public class SessaoTreinoController {

    @Autowired
    private SessaoTreinoRepository sessaoRepository;

    @Autowired
    private TreinoRepository treinoRepository;

    @Autowired
    private ExercicioRepository exercicioRepository;

    @PostMapping
    public ResponseEntity registrarSessao(@RequestBody DadosSessaoTreino dados) {
        var usuarioLogado = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        var treino = treinoRepository.findById(dados.treinoId())
                .orElseThrow(() -> new RuntimeException("Treino não encontrado"));

        SessaoTreino sessao = new SessaoTreino();
        sessao.setUsuario(usuarioLogado);
        sessao.setTreino(treino);
        sessao.setDataHora(LocalDateTime.now());

        dados.registros().forEach(reg -> {
            var exercicio = exercicioRepository.findById(reg.exercicioId())
                    .orElseThrow(() -> new RuntimeException("Exercício não encontrado"));

            RegistroExercicio registro = new RegistroExercicio();
            registro.setExercicio(exercicio);
            registro.setSeriesFeitas(reg.seriesFeitas());
            registro.setRepeticoesFeitas(reg.repeticoesFeitas());
            registro.setCargaUsada(reg.cargaUsada());

            sessao.adicionarRegistro(registro);
        });

        sessaoRepository.save(sessao);
        return ResponseEntity.ok("Treino registrado com sucesso!");
    }
    @GetMapping
    public ResponseEntity listarHistorico() {
        var usuarioLogado = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        var sessoes = sessaoRepository.findByUsuarioIdOrderByDataHoraDesc(usuarioLogado.getId());

        var dtos = sessoes.stream().map(sessao -> new br.com.fitnessproai.backend.treino.dto.DadosListagemSessao(
                sessao.getId(),
                sessao.getDataHora(),
                sessao.getTreino().getNomeFicha(),
                sessao.getRegistros().stream().map(reg -> new br.com.fitnessproai.backend.treino.dto.DadosListagemRegistro(
                        reg.getExercicio().getNome(),
                        reg.getSeriesFeitas(),
                        reg.getRepeticoesFeitas(),
                        reg.getCargaUsada()
                )).toList()
        )).toList();

        return ResponseEntity.ok(dtos);
    }




}