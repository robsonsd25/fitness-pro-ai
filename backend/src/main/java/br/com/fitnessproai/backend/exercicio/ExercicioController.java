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
        var exercicio = new Exercicio(null, dados.nome(), dados.grupoMuscular(), dados.equipamento());
        repository.save(exercicio);
        return ResponseEntity.ok("Exercício cadastrado com sucesso!");
    }

    @GetMapping
    public ResponseEntity<List<Exercicio>> listar() {
        // Como essa rota exige token, o Spring só chega aqui se o usuário estiver logado!
        return ResponseEntity.ok(repository.findAll());
    }
}