package br.com.fitnessproai.backend.ia;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.Map;

@Service
public class GeminiService {

    @Value("${api.gemini.key}")
    private String apiKey;

    private final RestClient restClient = RestClient.create();

    public String gerarResposta(String mensagemUsuario) {
        // Modelo atualizado para gemini-3.8-flash
        String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent";

        Map<String, Object> body = Map.of(
                "contents", new Object[]{
                        Map.of("parts", new Object[]{
                                Map.of("text", mensagemUsuario)
                        })
                },
                "systemInstruction", Map.of(
                        "parts", new Object[]{
                                Map.of("text", "Você é o assistente do Fitness Pro AI, um especialista em musculação, emagrecimento e nutrição. Responda de forma clara, curta e motivadora.")
                        }
                )
        );

        try {
            String responseBody = restClient.post()
                    .uri(url)
                    .header("x-goog-api-key", apiKey) // Chave no cabeçalho correto
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(String.class);

            ObjectMapper mapper = new ObjectMapper();
            JsonNode rootNode = mapper.readTree(responseBody);

            return rootNode.path("candidates").get(0)
                    .path("content").path("parts").get(0)
                    .path("text").asText();

        } catch (RestClientException e) {
            System.err.println("ERRO NA API DO GEMINI: " + e.getMessage());
            return "Desculpe, tive um problema com a API do Google.";
        } catch (Exception e) {
            e.printStackTrace();
            return "Desculpe, ocorreu um erro inesperado.";
        }
    }

    public String gerarTreinoJson(String pedidoUsuario, String listaExercicios) {
        String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent";

        String promptSistema = "Você é um personal trainer. O usuário vai pedir um treino. " +
                "Você deve montar o treino ESCOLHENDO APENAS os exercícios da lista fornecida. " +
                "Sua resposta deve ser ESTRITAMENTE um JSON válido, sem marcações markdown, sem textos antes ou depois. " +
                "O formato do JSON deve ser EXATAMENTE este: " +
                "{\"nomeFicha\": \"Nome do Treino\", \"exercicios\": [{\"exercicioId\": 1, \"series\": 3, \"repeticoes\": 12, \"carga\": 0.0}]}. " +
                "Aqui está a lista de exercícios disponíveis (ID - Nome): " + listaExercicios;

        Map<String, Object> body = Map.of(
                "contents", new Object[]{
                        Map.of("parts", new Object[]{ Map.of("text", pedidoUsuario) })
                },
                "systemInstruction", Map.of(
                        "parts", new Object[]{ Map.of("text", promptSistema) }
                )
        );

        try {
            String responseBody = restClient.post()
                    .uri(url)
                    .header("x-goog-api-key", apiKey) // Chave no cabeçalho
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(String.class);

            ObjectMapper mapper = new ObjectMapper();
            JsonNode rootNode = mapper.readTree(responseBody);
            String jsonGerado = rootNode.path("candidates").get(0)
                    .path("content").path("parts").get(0)
                    .path("text").asText();

            return jsonGerado.replace("```json", "").replace("```", "").trim();

        } catch (Exception e) {
            System.err.println("ERRO NA API DO GEMINI (Treino): " + e.getMessage());
            return null;
        }
    }
}