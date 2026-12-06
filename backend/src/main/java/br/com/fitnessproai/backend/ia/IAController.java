package br.com.fitnessproai.backend.ia;

import br.com.fitnessproai.backend.exercicio.ExercicioRepository;
import br.com.fitnessproai.backend.ia.dto.DadosMensagemIA;
import br.com.fitnessproai.backend.ia.dto.DadosRespostaIA;
import br.com.fitnessproai.backend.treino.Treino;
import br.com.fitnessproai.backend.treino.TreinoExercicio;
import br.com.fitnessproai.backend.treino.TreinoRepository;
import br.com.fitnessproai.backend.treino.dto.DadosCadastroTreino;
import br.com.fitnessproai.backend.usuario.Usuario;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ia")
public class IAController {

    @Autowired
    private GeminiService geminiService;

    @Autowired
    private ExercicioRepository exercicioRepository;

    @Autowired
    private TreinoRepository treinoRepository;

    @PostMapping("/chat")
    public ResponseEntity conversar(@RequestBody DadosMensagemIA dados) {
        String resposta = geminiService.gerarResposta(dados.mensagem());
        return ResponseEntity.ok(new DadosRespostaIA(resposta));
    }

    @PostMapping("/gerar-treino")
    public ResponseEntity gerarTreinoComIA(@RequestBody DadosMensagemIA dados) {
        try {
            // 1. Prepara a lista de exercícios para a IA
            var exercicios = exercicioRepository.findAll();
            StringBuilder listaFormatada = new StringBuilder();
            for (var ex : exercicios) {
                listaFormatada.append(ex.getId()).append(" - ").append(ex.getNome()).append("\n");
            }

            // 2. Pede para a IA gerar o JSON
            String jsonTreino = geminiService.gerarTreinoJson(dados.mensagem(), listaFormatada.toString());
            if (jsonTreino == null) return ResponseEntity.badRequest().body("Erro na IA.");

            // 3. Converte o JSON da IA para o nosso DTO
            ObjectMapper mapper = new ObjectMapper();
            DadosCadastroTreino dadosTreino = mapper.readValue(jsonTreino, DadosCadastroTreino.class);

            // 4. Salva no Banco (mesma lógica do TreinoController)
            var usuarioLogado = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            Treino novoTreino = new Treino();
            novoTreino.setNomeFicha(dadosTreino.nomeFicha());
            novoTreino.setUsuario(usuarioLogado);

            dadosTreino.exercicios().forEach(dadosExercicio -> {
                var exercicio = exercicioRepository.findById(dadosExercicio.exercicioId()).orElse(null);
                if (exercicio != null) {
                    TreinoExercicio item = new TreinoExercicio();
                    item.setExercicio(exercicio);
                    item.setSeries(dadosExercicio.series());
                    item.setRepeticoes(dadosExercicio.repeticoes());
                    item.setCarga(dadosExercicio.carga());
                    novoTreino.adicionarExercicio(item);
                }
            });

            treinoRepository.save(novoTreino);
            return ResponseEntity.ok(new DadosRespostaIA("Treino '" + dadosTreino.nomeFicha() + "' criado com sucesso pela IA!"));

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("A IA não conseguiu gerar um treino válido. Tente ser mais específico no pedido.");
        }
    }
}