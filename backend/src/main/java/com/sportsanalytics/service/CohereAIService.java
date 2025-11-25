package com.sportsanalytics.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
public class CohereAIService {
    
    private final WebClient webClient;
    private final String apiKey;
    private final String baseUrl;
    private final boolean enabled;
    
    public CohereAIService(
        @Value("${cohere.api.key:}") String apiKey,
        @Value("${cohere.api.base-url:https://api.cohere.com/v2}") String baseUrl,
        @Value("${cohere.api.enabled:true}") boolean enabled
    ) {
        this.apiKey = apiKey;
        this.baseUrl = baseUrl;
        this.enabled = enabled && apiKey != null && !apiKey.isEmpty();
        
        this.webClient = WebClient.builder()
            .baseUrl(baseUrl)
            .defaultHeader("Authorization", "Bearer " + apiKey)
            .defaultHeader("Content-Type", "application/json")
            .build();
    }
    
    public String generatePrediction(String matchId, String team1, String team2, Map<String, Object> matchStats) {
        if (!enabled) {
            return generateMockPrediction(matchId, team1, team2, matchStats);
        }
        
        try {
            String prompt = buildPredictionPrompt(matchId, team1, team2, matchStats);
            String responseText = sendChat(prompt, 0.7, 500);
            if (responseText != null && !responseText.isBlank()) {
                return responseText;
            }
        } catch (Exception e) {
            log.error("Error calling Cohere API", e);
        }
        
        return generateMockPrediction(matchId, team1, team2, matchStats);
    }
    
    public String answerQuestion(String question, String context) {
        if (!enabled) {
            return generateMockAnswer(question);
        }
        
        try {
            String prompt = buildQAPrompt(question, context);
            String responseText = sendChat(prompt, 0.5, 300);
            if (responseText != null && !responseText.isBlank()) {
                return responseText;
            }
        } catch (Exception e) {
            log.error("Error calling Cohere API for Q&A", e);
        }
        
        return generateMockAnswer(question);
    }
    
    private String buildPredictionPrompt(String matchId, String team1, String team2, Map<String, Object> stats) {
        return String.format(
            "You are a cricket analytics expert. Analyze the following match data and provide a detailed prediction:\n\n" +
            "Match: %s vs %s\n" +
            "Match ID: %s\n" +
            "Statistics: %s\n\n" +
            "Provide a comprehensive prediction including:\n" +
            "1. Likely winner and probability\n" +
            "2. Key factors influencing the outcome\n" +
            "3. Player performance expectations\n" +
            "4. Match scenario predictions\n\n" +
            "Keep the response concise, professional, and data-driven.",
            team1, team2, matchId, stats.toString()
        );
    }
    
    private String buildQAPrompt(String question, String context) {
        return String.format(
            "You are a cricket analytics assistant. Answer the following question about cricket matches:\n\n" +
            "Context: %s\n\n" +
            "Question: %s\n\n" +
            "Provide a clear, accurate, and helpful answer based on the context provided.",
            context, question
        );
    }
    
    private String generateMockPrediction(String matchId, String team1, String team2, Map<String, Object> stats) {
        return String.format(
            "Based on current match statistics, %s has a slight advantage with a 58%% win probability. " +
            "Key factors include run rate advantage, wickets remaining, and recent form. " +
            "The match is expected to be competitive with both teams showing strong performances.",
            team1
        );
    }
    
    private String generateMockAnswer(String question) {
        return "Based on the current match data, I can help you understand cricket analytics. " +
               "The platform provides real-time statistics, predictions, and sentiment analysis. " +
               "Would you like to know more about a specific aspect of the match?";
    }

    @SuppressWarnings("unchecked")
    private String sendChat(String prompt, double temperature, int maxTokens) {
        Map<String, Object> message = new HashMap<>();
        message.put("role", "user");
        message.put("content", prompt);

        Map<String, Object> request = new HashMap<>();
        request.put("model", "command-r");
        request.put("messages", java.util.List.of(message));
        request.put("temperature", temperature);
        request.put("max_tokens", maxTokens);

        Map<String, Object> response = webClient.post()
            .uri("/chat")
            .bodyValue(request)
            .retrieve()
            .bodyToMono(Map.class)
            .timeout(java.time.Duration.ofSeconds(10))
            .block();

        if (response == null) {
            return null;
        }

        Object messageObj = response.get("message");
        if (messageObj instanceof Map messageMap) {
            Object contentObj = messageMap.get("content");
            if (contentObj instanceof java.util.List contentList && !contentList.isEmpty()) {
                Object first = contentList.get(0);
                if (first instanceof Map contentMap) {
                    Object text = contentMap.get("text");
                    if (text != null) {
                        return text.toString();
                    }
                }
            }
            Object text = messageMap.get("text");
            if (text != null) {
                return text.toString();
            }
        }

        Object text = response.get("text");
        return text != null ? text.toString() : null;
    }
}

