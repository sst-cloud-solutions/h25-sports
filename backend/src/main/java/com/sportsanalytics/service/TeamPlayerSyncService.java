package com.sportsanalytics.service;

import com.sportsanalytics.model.Match;
import com.sportsanalytics.model.Player;
import com.sportsanalytics.model.Team;
import com.sportsanalytics.repository.PlayerRepository;
import com.sportsanalytics.repository.TeamRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Slf4j
@Service
public class TeamPlayerSyncService {

    private final TeamRepository teamRepository;
    private final PlayerRepository playerRepository;

    public TeamPlayerSyncService(
        TeamRepository teamRepository,
        PlayerRepository playerRepository
    ) {
        this.teamRepository = teamRepository;
        this.playerRepository = playerRepository;
    }

    public void syncFromMatch(Match match) {
        if (match == null || match.getTeams() == null || match.getTeams().isEmpty()) {
            log.debug("No teams to sync for match {}", match != null ? match.getMatchId() : "null");
            return;
        }

        match.getTeams().forEach((key, matchTeam) -> {
            if (matchTeam == null || matchTeam.getName() == null || matchTeam.getName().isBlank()) {
                return;
            }

            String teamId = slugify(matchTeam.getName());
            Team team = teamRepository.findByTeamId(teamId)
                .orElseGet(() -> {
                    Team t = new Team();
                    t.setTeamId(teamId);
                    t.setCreatedAt(LocalDateTime.now());
                    return t;
                });

            team.setName(matchTeam.getName());
            team.setCountry(match.getCountry());
            team.setUpdatedAt(LocalDateTime.now());
            team.setStatistics(buildTeamStats(match, matchTeam.getName()));
            teamRepository.save(team);

            if (matchTeam.getPlayers() != null) {
                matchTeam.getPlayers().forEach(playerData -> {
                    if (playerData == null) return;

                    String playerId = playerData.getId() != null && !playerData.getId().isBlank()
                        ? playerData.getId()
                        : slugify(matchTeam.getName() + "-" + playerData.getName());

                    if (playerId == null || playerId.isBlank()) {
                        return;
                    }

                    Player player = playerRepository.findByPlayerId(playerId)
                        .orElseGet(() -> {
                            Player p = new Player();
                            p.setPlayerId(playerId);
                            p.setCreatedAt(LocalDateTime.now());
                            return p;
                        });

                    player.setName(
                        playerData.getName() != null && !playerData.getName().isBlank()
                            ? playerData.getName()
                            : playerId
                    );
                    player.setTeamId(teamId);
                    player.setRole(playerData.getRole());
                    player.setUpdatedAt(LocalDateTime.now());
                    player.setStatistics(buildPlayerStats(player, match, matchTeam.getName(), playerData.getRole()));
                    playerRepository.save(player);
                });
            }
        });
    }

    private Map<String, Object> buildTeamStats(Match match, String teamName) {
        Map<String, Object> stats = new HashMap<>();
        stats.put("lastMatchId", match.getMatchId());
        stats.put("matchesPlayed", 1);

        if (match.getResult() != null) {
            String projectedWinner = match.getResult().getProjectedWinner();
            if (projectedWinner != null && projectedWinner.equalsIgnoreCase(teamName)) {
                stats.put("wins", 1);
            } else {
                stats.put("wins", 0);
            }
        }

        int totalRuns = 0;
        int totalWickets = 0;
        if (match.getInnings() != null) {
            for (Match.Innings innings : match.getInnings()) {
                if (innings != null && teamName.equals(innings.getBattingTeam())) {
                    totalRuns += Optional.ofNullable(innings.getTotalRuns()).orElse(0);
                    totalWickets += Optional.ofNullable(innings.getTotalWickets()).orElse(0);
                }
            }
        }
        stats.put("totalRuns", totalRuns);
        stats.put("totalWickets", totalWickets);

        return stats;
    }

    private Map<String, Object> buildPlayerStats(Player existing, Match match, String teamName, String role) {
        Map<String, Object> stats = existing != null && existing.getStatistics() != null
            ? new HashMap<>(existing.getStatistics())
            : new HashMap<>();

        stats.put("teamName", teamName);
        stats.put("lastMatchId", match.getMatchId());
        if (role != null) {
            stats.put("role", role);
        }
        int matchesTracked = ((Number) stats.getOrDefault("matchesTracked", 0)).intValue();
        stats.put("matchesTracked", matchesTracked + 1);
        return stats;
    }

    private String slugify(String input) {
        if (input == null) {
            return null;
        }
        String slug = input.toLowerCase()
            .replaceAll("[^a-z0-9]+", "-")
            .replaceAll("(^-|-$)", "");
        return slug.isBlank() ? null : slug;
    }
}

