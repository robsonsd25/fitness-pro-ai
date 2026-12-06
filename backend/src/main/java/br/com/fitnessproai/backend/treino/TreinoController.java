package br.com.fitnessproai.backend.treino;

import br.com.fitnessproai.backend.exercicio.ExercicioRepository;
import br.com.fitnessproai.backend.treino.dto.DadosCadastroTreino;
import br.com.fitnessproai.backend.treino.dto.DadosListagemExercicioTreino;
import br.com.fitnessproai.backend.treino.dto.DadosListagemTreino;
import br.com.fitnessproai.backend.usuario.Usuario;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/treinos")
public class TreinoController {

    @Autowired
    private TreinoRepository treinoRepository;

    @Autowired
    private ExercicioRepository exercicioRepository;

    @PostMapping
    public ResponseEntity cadastrar(@RequestBody DadosCadastroTreino dados) {
        var usuarioLogado = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        Treino novoTreino = new Treino();
        novoTreino.setNomeFicha(dados.nomeFicha());
        novoTreino.setUsuario(usuarioLogado);

        dados.exercicios().forEach(dadosExercicio -> {
            var exercicio = exercicioRepository.findById(dadosExercicio.exercicioId())
                    .orElseThrow(() -> new RuntimeException("Exercício não encontrado"));

            TreinoExercicio item = new TreinoExercicio();
            item.setExercicio(exercicio);
            item.setSeries(dadosExercicio.series());
            item.setRepeticoes(dadosExercicio.repeticoes());
            item.setCarga(dadosExercicio.carga());

            novoTreino.adicionarExercicio(item);
        });

        treinoRepository.save(novoTreino);

        return ResponseEntity.ok("Ficha de treino criada com sucesso!");
    }

    @GetMapping
    public ResponseEntity listarTreinosDoUsuario() {
        var usuarioLogado = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        var treinos = treinoRepository.findByUsuarioId(usuarioLogado.getId());

        var listaDtos = treinos.stream().map(treino -> new DadosListagemTreino(
                treino.getId(),
                treino.getNomeFicha(),
                treino.getExercicios().stream().map(item -> new DadosListagemExercicioTreino(
                        item.getExercicio().getId(), // <-- Enviando o ID para o React
                        item.getExercicio().getNome(),
                        item.getSeries(),
                        item.getRepeticoes(),
                        item.getCarga()
                )).toList()
        )).toList();

        return ResponseEntity.ok(listaDtos);
    }
}