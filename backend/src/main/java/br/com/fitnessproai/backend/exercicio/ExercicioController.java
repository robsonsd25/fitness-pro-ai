package br.com.fitnessproai.backend.exercicio;

import br.com.fitnessproai.backend.exercicio.dto.DadosCadastroExercicio;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/exercicios")
public class ExercicioController {

    @Autowired
    private ExercicioRepository repository;

    @PostMapping
    public ResponseEntity cadastrar(@RequestBody DadosCadastroExercicio dados) {
        var exercicio = new Exercicio(
                null, dados.nome(), dados.grupoMuscular(), dados.equipamento(),
                dados.musculosSecundarios(), dados.nivelDificuldade(),
                dados.instrucoes(), dados.errosComuns(), dados.videoUrl()
        );
        repository.save(exercicio);
        return ResponseEntity.ok("Exercício cadastrado!");
    }

    @GetMapping
    public ResponseEntity<List<Exercicio>> listar() {
        return ResponseEntity.ok(repository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity buscarPorId(@PathVariable Long id) {
        return repository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}