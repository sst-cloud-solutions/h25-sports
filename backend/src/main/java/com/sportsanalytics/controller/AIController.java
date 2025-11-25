package com.sportsanalytics.controller;

import com.sportsanalytics.service.CohereAIService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/ai")
@Tag(name = "AI", description = "Cohere AI integration APIs")
public class AIController {
    
    private final CohereAIService cohereAIService;
    
    @Autowired
    public AIController(CohereAIService cohereAIService) {
        this.cohereAIService = cohereAIService;
    }
    
    @PostMapping("/predict")
    @Operation(summary = "Generate AI-powered match prediction")
    public ResponseEntity<Map<String, Object>> generatePrediction(@RequestBody Map<String, Object> request) {
        String matchId = (String) request.get("matchId");
        String team1 = (String) request.get("team1");
        String team2 = (String) request.get("team2");
        Map<String, Object> stats = (Map<String, Object>) request.get("stats");
        
        if (matchId == null || team1 == null || team2 == null) {
            return ResponseEntity.badRequest().build();
        }
        
        String prediction = cohereAIService.generatePrediction(matchId, team1, team2, stats != null ? stats : new HashMap<>());
        
        Map<String, Object> response = new HashMap<>();
        response.put("matchId", matchId);
        response.put("prediction", prediction);
        response.put("source", "cohere-ai");
        
        return ResponseEntity.ok(response);
    }
    
    @PostMapping("/chat")
    @Operation(summary = "Chat with AI assistant about cricket")
    public ResponseEntity<Map<String, Object>> chat(@RequestBody Map<String, Object> request) {
        String question = (String) request.get("question");
        String context = (String) request.getOrDefault("context", "Cricket match analytics and statistics");
        
        if (question == null || question.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        
        String answer = cohereAIService.answerQuestion(question, context);
        
        Map<String, Object> response = new HashMap<>();
        response.put("question", question);
        response.put("answer", answer);
        response.put("source", "cohere-ai");
        
        return ResponseEntity.ok(response);
    }
}

