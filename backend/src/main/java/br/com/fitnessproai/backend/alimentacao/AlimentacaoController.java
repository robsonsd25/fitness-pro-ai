package br.com.fitnessproai.backend.alimentacao;

import br.com.fitnessproai.backend.alimentacao.dto.DadosListagemRefeicao;
import br.com.fitnessproai.backend.alimentacao.dto.DadosRegistroRefeicao;
import br.com.fitnessproai.backend.ia.dto.DadosAnaliseRefeicao; // <-- Único import correto para a IA
import br.com.fitnessproai.backend.usuario.Usuario;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/alimentacao")
public class AlimentacaoController {

    @Autowired
    private AlimentoRepository alimentoRepository;

    @Autowired
    private RegistroAlimentarRepository registroRepository;

    @GetMapping("/alimentos")
    public ResponseEntity listarAlimentos() {
        return ResponseEntity.ok(alimentoRepository.findAll());
    }

    @PostMapping("/registrar")
    public ResponseEntity registrarRefeicao(@RequestBody DadosRegistroRefeicao dados) {
        var usuarioLogado = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        var alimento = alimentoRepository.findById(dados.alimentoId()).orElseThrow();
        salvarRegistro(usuarioLogado, alimento, dados.quantidadeGramas());
        return ResponseEntity.ok("Refeição registrada!");
    }

    // NOVO ENDPOINT: Salvar Análise da IA no Diário
    @PostMapping("/registrar-ia")
    public ResponseEntity registrarRefeicaoIA(@RequestBody DadosAnaliseRefeicao dados) {
        var usuarioLogado = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        // Cria um novo alimento no banco com os dados estimados pela IA
        Alimento novoAlimento = new Alimento();
        novoAlimento.setNome(dados.nome() + " (Estimado IA)");
        novoAlimento.setCaloriasPor100g(dados.calorias());
        novoAlimento.setProteinasPor100g(dados.proteinas());
        novoAlimento.setCarboidratosPor100g(dados.carboidratos());
        novoAlimento.setGordurasPor100g(dados.gorduras());
        alimentoRepository.save(novoAlimento);

        // Registra como 100g no diário
        salvarRegistro(usuarioLogado, novoAlimento, 100.0);

        return ResponseEntity.ok("Refeição da foto adicionada ao diário!");
    }

    private void salvarRegistro(Usuario usuario, Alimento alimento, Double quantidade) {
        RegistroAlimentar registro = new RegistroAlimentar();
        registro.setUsuario(usuario);
        registro.setAlimento(alimento);
        registro.setData(LocalDate.now());
        registro.setQuantidadeGramas(quantidade);
        registroRepository.save(registro);
    }

    @GetMapping("/hoje")
    public ResponseEntity listarRefeicoesDeHoje() {
        var usuarioLogado = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        var registros = registroRepository.findByUsuarioIdAndData(usuarioLogado.getId(), LocalDate.now());

        List<DadosListagemRefeicao> dtos = registros.stream().map(reg -> {
            double fator = reg.getQuantidadeGramas() / 100.0;
            return new DadosListagemRefeicao(
                    reg.getId(), reg.getAlimento().getNome(), reg.getQuantidadeGramas(),
                    reg.getAlimento().getCaloriasPor100g() * fator,
                    reg.getAlimento().getProteinasPor100g() * fator,
                    reg.getAlimento().getCarboidratosPor100g() * fator,
                    reg.getAlimento().getGordurasPor100g() * fator
            );
        }).toList();

        return ResponseEntity.ok(dtos);
    }
}