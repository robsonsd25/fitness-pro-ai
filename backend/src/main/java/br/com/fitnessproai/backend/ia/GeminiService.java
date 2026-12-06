package br.com.fitnessproai.backend.ia;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.List;
import java.util.Map;

@Service
public class GeminiService {

    @Value("${api.gemini.key}")
    private String apiKey;

    private final RestClient restClient = RestClient.create();
    private final String BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

    public String gerarResposta(String mensagemUsuario) {
        Map<String, Object> body = Map.of(
                "contents", List.of(Map.of("parts", List.of(Map.of("text", mensagemUsuario)))),
                "systemInstruction", Map.of("parts", List.of(Map.of("text", "Você é o assistente do Fitness Pro AI. Seja curto e motivador.")))
        );
        return executarChamada(body);
    }

    public String gerarTreinoJson(String pedidoUsuario, String listaExercicios) {
        String promptSistema = "Você é um personal trainer. Monte o treino ESCOLHENDO APENAS os exercícios da lista. " +
                "Responda ESTRITAMENTE um JSON válido: {\"nomeFicha\": \"Nome\", \"exercicios\": [{\"exercicioId\": 1, \"series\": 3, \"repeticoes\": 12, \"carga\": 0.0}]}. " +
                "Lista: " + listaExercicios;

        Map<String, Object> body = Map.of(
                "contents", List.of(Map.of("parts", List.of(Map.of("text", pedidoUsuario)))),
                "systemInstruction", Map.of("parts", List.of(Map.of("text", promptSistema)))
        );

        String json = executarChamada(body);
        return json != null ? json.replace("```json", "").replace("```", "").trim() : null;
    }

    // NOVO MÉTODO: Analisar Imagem (Multimodal)
    public String analisarImagemComida(String base64Image) {
        String prompt = "Analise a imagem e identifique a comida. Estime os macros TOTAIS do prato. " +
                "Responda ESTRITAMENTE com um JSON válido (sem markdown): " +
                "{\"nome\": \"Nome do Prato\", \"calorias\": 0, \"proteinas\": 0, \"carboidratos\": 0, \"gorduras\": 0}. " +
                "Se não for comida, retorne {\"nome\": \"Erro\", \"calorias\": 0, \"proteinas\": 0, \"carboidratos\": 0, \"gorduras\": 0}.";

        // Remove o prefixo "data:image/jpeg;base64," se existir
        String base64Limpo = base64Image.contains(",") ? base64Image.split(",")[1] : base64Image;

        Map<String, Object> imagePart = Map.of(
                "inline_data", Map.of(
                        "mime_type", "image/jpeg",
                        "data", base64Limpo
                )
        );

        Map<String, Object> body = Map.of(
                "contents", List.of(Map.of("parts", List.of(
                        Map.of("text", prompt),
                        imagePart
                )))
        );

        String json = executarChamada(body);
        return json != null ? json.replace("```json", "").replace("```", "").trim() : null;
    }

    private String executarChamada(Map<String, Object> body) {
        try {
            String responseBody = restClient.post()
                    .uri(BASE_URL)
                    .header("x-goog-api-key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(String.class);

            JsonNode rootNode = new ObjectMapper().readTree(responseBody);
            return rootNode.path("candidates").get(0).path("content").path("parts").get(0).path("text").asText();
        } catch (RestClientException e) {
            System.err.println("ERRO NA API DO GEMINI: " + e.getMessage());
            return null;
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }
}