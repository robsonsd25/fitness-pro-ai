package br.com.fitnessproai.backend.alimentacao;

import br.com.fitnessproai.backend.alimentacao.dto.DadosListagemRefeicao;
import br.com.fitnessproai.backend.alimentacao.dto.DadosRegistroRefeicao;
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
        var alimento = alimentoRepository.findById(dados.alimentoId())
                .orElseThrow(() -> new RuntimeException("Alimento não encontrado"));

        RegistroAlimentar registro = new RegistroAlimentar();
        registro.setUsuario(usuarioLogado);
        registro.setAlimento(alimento);
        registro.setData(LocalDate.now());
        registro.setQuantidadeGramas(dados.quantidadeGramas());

        registroRepository.save(registro);
        return ResponseEntity.ok("Refeição registrada com sucesso!");
    }

    @GetMapping("/hoje")
    public ResponseEntity listarRefeicoesDeHoje() {
        var usuarioLogado = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        var registros = registroRepository.findByUsuarioIdAndData(usuarioLogado.getId(), LocalDate.now());

        List<DadosListagemRefeicao> dtos = registros.stream().map(reg -> {
            // Cálculo proporcional à quantidade (base 100g)
            double fator = reg.getQuantidadeGramas() / 100.0;
            return new DadosListagemRefeicao(
                    reg.getId(),
                    reg.getAlimento().getNome(),
                    reg.getQuantidadeGramas(),
                    reg.getAlimento().getCaloriasPor100g() * fator,
                    reg.getAlimento().getProteinasPor100g() * fator,
                    reg.getAlimento().getCarboidratosPor100g() * fator,
                    reg.getAlimento().getGordurasPor100g() * fator
            );
        }).toList();

        return ResponseEntity.ok(dtos);
    }
}