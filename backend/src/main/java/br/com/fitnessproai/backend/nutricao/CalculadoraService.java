package br.com.fitnessproai.backend.nutricao;

import br.com.fitnessproai.backend.perfil.Perfil;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class CalculadoraService {

    public Map<String, Double> calcularMacros(Perfil perfil) {
        // 1. Cálculo da TMB (Taxa Metabólica Basal)
        // Fórmula Mifflin-St Jeor (Considerando um fator médio para ambos os sexos,
        // já que não temos o campo sexo no perfil ainda. Usaremos -78 como base neutra).
        double tmb = (10 * perfil.getPesoAtual()) + (6.25 * perfil.getAltura() * 100) - (5 * perfil.getIdade()) - 78;

        // 2. Fator de Atividade (Estimativa para treinos moderados)
        double get = tmb * 1.55;

        // 3. Ajuste pelo Objetivo
        double caloriasAlvo = get;
        if ("GANHAR_MASSA".equals(perfil.getObjetivo())) {
            caloriasAlvo = get + 500; // Superávit calórico
        } else if ("EMAGRECER".equals(perfil.getObjetivo())) {
            caloriasAlvo = get - 500; // Déficit calórico
        }

        // 4. Distribuição dos Macronutrientes
        // Proteína: 2g por kg de peso corporal (para hipertrofia/manutenção)
        double proteinas = perfil.getPesoAtual() * 2.0;
        double caloriasProteinas = proteinas * 4;

        // Gordura: 1g por kg de peso corporal
        double gorduras = perfil.getPesoAtual() * 1.0;
        double caloriasGorduras = gorduras * 9;

        // Carboidrato: O que sobrar das calorias
        double caloriasCarboidratos = caloriasAlvo - caloriasProteinas - caloriasGorduras;
        double carboidratos = caloriasCarboidratos / 4;

        // Evitar números negativos se a meta calórica for muito baixa
        if (carboidratos < 0) carboidratos = 0;

        Map<String, Double> resultado = new HashMap<>();
        resultado.put("caloriasAlvo", Math.round(caloriasAlvo * 10.0) / 10.0);
        resultado.put("proteinas", Math.round(proteinas * 10.0) / 10.0);
        resultado.put("carboidratos", Math.round(carboidratos * 10.0) / 10.0);
        resultado.put("gorduras", Math.round(gorduras * 10.0) / 10.0);

        return resultado;
    }
}