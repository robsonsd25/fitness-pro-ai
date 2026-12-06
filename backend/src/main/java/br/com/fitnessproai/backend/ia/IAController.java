package br.com.fitnessproai.backend.ia;

import br.com.fitnessproai.backend.exercicio.ExercicioRepository;
import br.com.fitnessproai.backend.ia.dto.DadosAnaliseRefeicao;
import br.com.fitnessproai.backend.ia.dto.DadosImagem;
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

    @Autowired private GeminiService geminiService;
    @Autowired private ExercicioRepository exercicioRepository;
    @Autowired private TreinoRepository treinoRepository;

    @PostMapping("/chat")
    public ResponseEntity conversar(@RequestBody DadosMensagemIA dados) {
        String resposta = geminiService.gerarResposta(dados.mensagem());
        return ResponseEntity.ok(new DadosRespostaIA(resposta));
    }

    @PostMapping("/gerar-treino")
    public ResponseEntity gerarTreinoComIA(@RequestBody DadosMensagemIA dados) {
        try {
            var exercicios = exercicioRepository.findAll();
            StringBuilder listaFormatada = new StringBuilder();
            for (var ex : exercicios) listaFormatada.append(ex.getId()).append(" - ").append(ex.getNome()).append("\n");

            String jsonTreino = geminiService.gerarTreinoJson(dados.mensagem(), listaFormatada.toString());
            if (jsonTreino == null) return ResponseEntity.badRequest().body("Erro na IA.");

            DadosCadastroTreino dadosTreino = new ObjectMapper().readValue(jsonTreino, DadosCadastroTreino.class);
            var usuarioLogado = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

            Treino novoTreino = new Treino();
            novoTreino.setNomeFicha(dadosTreino.nomeFicha());
            novoTreino.setUsuario(usuarioLogado);

            dadosTreino.exercicios().forEach(de -> {
                var ex = exercicioRepository.findById(de.exercicioId()).orElse(null);
                if (ex != null) {
                    TreinoExercicio item = new TreinoExercicio();
                    item.setExercicio(ex);
                    item.setSeries(de.series());
                    item.setRepeticoes(de.repeticoes());
                    item.setCarga(de.carga());
                    novoTreino.adicionarExercicio(item);
                }
            });
            treinoRepository.save(novoTreino);
            return ResponseEntity.ok(new DadosRespostaIA("Treino criado com sucesso!"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("A IA não conseguiu gerar o treino.");
        }
    }

    // NOVO ENDPOINT: Analisar Refeição por Foto
    @PostMapping("/analisar-refeicao")
    public ResponseEntity analisarRefeicao(@RequestBody DadosImagem dados) {
        try {
            String jsonResposta = geminiService.analisarImagemComida(dados.base64Image());
            if (jsonResposta == null) return ResponseEntity.badRequest().body("Erro ao analisar a imagem.");

            DadosAnaliseRefeicao analise = new ObjectMapper().readValue(jsonResposta, DadosAnaliseRefeicao.class);

            if ("Erro".equalsIgnoreCase(analise.nome())) {
                return ResponseEntity.badRequest().body("A imagem não parece ser de uma comida.");
            }

            return ResponseEntity.ok(analise);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Falha ao processar a imagem.");
        }
    }
}