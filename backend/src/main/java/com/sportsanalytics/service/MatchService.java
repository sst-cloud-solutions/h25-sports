package com.sportsanalytics.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.sportsanalytics.model.Match;
import com.sportsanalytics.repository.MatchRepository;
import com.sportsanalytics.service.TeamPlayerSyncService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Slf4j
@Service
public class MatchService {
    
    private final MatchRepository matchRepository;
    private final TeamPlayerSyncService teamPlayerSyncService;
    private final ObjectMapper objectMapper;
    private final String basePath;
    
    public MatchService(
        MatchRepository matchRepository,
        TeamPlayerSyncService teamPlayerSyncService,
        @Value("${cricket.data.base-path:../cricket-data}") String basePath
    ) {
        this.matchRepository = matchRepository;
        this.teamPlayerSyncService = teamPlayerSyncService;
        this.basePath = basePath;
        this.objectMapper = new ObjectMapper();
        this.objectMapper.registerModule(new JavaTimeModule());
        this.objectMapper.configure(com.fasterxml.jackson.databind.DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
    }
    
    public Optional<Match> getMatch(String matchId) {
        return matchRepository.findByMatchId(matchId);
    }
    
    public List<Match> getAllMatches() {
        return matchRepository.findAll();
    }
    
    public Match loadMatchFromFile() {
        try {
            Path filePath = Paths.get(basePath, "match-metadata.json");
            if (Files.exists(filePath)) {
                Match match = objectMapper.readValue(filePath.toFile(), Match.class);
                match.setCreatedAt(LocalDateTime.now());
                match.setUpdatedAt(LocalDateTime.now());
                
                Optional<Match> existing = matchRepository.findByMatchId(match.getMatchId());
                if (existing.isPresent()) {
                    match.setId(existing.get().getId());
                }
                
                Match saved = matchRepository.save(match);
                teamPlayerSyncService.syncFromMatch(saved);
                return saved;
            }
        } catch (IOException e) {
            log.error("Error loading match metadata", e);
        }
        return null;
    }
}

