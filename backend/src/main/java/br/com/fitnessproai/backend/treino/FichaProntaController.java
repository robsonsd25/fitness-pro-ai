package br.com.fitnessproai.backend.treino;

import br.com.fitnessproai.backend.usuario.Usuario;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/fichas-prontas")
public class FichaProntaController {

    @Autowired
    private FichaProntaRepository fichaProntaRepository;

    @Autowired
    private TreinoRepository treinoRepository;

    @GetMapping
    public ResponseEntity listar() {
        return ResponseEntity.ok(fichaProntaRepository.findAll());
    }

    @PostMapping("/{id}/copiar")
    public ResponseEntity copiarFicha(@PathVariable Long id) {
        var usuarioLogado = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        var fichaPronta = fichaProntaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ficha não encontrada"));

        Treino novoTreino = new Treino();
        novoTreino.setNomeFicha(fichaPronta.getNome());
        novoTreino.setUsuario(usuarioLogado);

        fichaPronta.getExercicios().forEach(exPronto -> {
            TreinoExercicio item = new TreinoExercicio();
            item.setExercicio(exPronto.getExercicio());
            item.setSeries(exPronto.getSeries());
            item.setRepeticoes(exPronto.getRepeticoes());
            item.setCarga(0.0); // Começa com carga 0
            novoTreino.adicionarExercicio(item);
        });

        treinoRepository.save(novoTreino);

        return ResponseEntity.ok("Ficha copiada para o seu perfil com sucesso!");
    }
}