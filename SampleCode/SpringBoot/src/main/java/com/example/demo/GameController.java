package com.example.demo;

import jakarta.servlet.http.HttpSession;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class GameController {

    private final JdbcTemplate jdbc;

    public GameController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    record RunRequest(Integer score) {}

    @PostMapping("/runs")
    @Transactional
    public ResponseEntity<?> saveRun(@RequestBody RunRequest req, HttpSession session) {
        Integer userId = (Integer) session.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Log in to save progress."));
        }
        if (req.score() == null || req.score() < 0 || req.score() > 1_000_000) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid score."));
        }

        jdbc.update("INSERT INTO runs (userId, score) VALUES (?, ?)", userId, req.score());

        // Unlockables the player now qualifies for but doesn't own yet
        List<Map<String, Object>> unlocked = jdbc.queryForList("""
                SELECT u.unlockableId, u.code, u.name, u.type
                FROM unlockables u
                CROSS JOIN (SELECT MAX(score) AS best, COUNT(*) AS runs, SUM(score) AS total
                            FROM runs WHERE userId = ?) s
                WHERE NOT EXISTS (SELECT 1 FROM user_unlocks x
                                  WHERE x.user_id = ? AND x.unlockableId = u.unlockableId)
                AND ((u.requirementType = 'high_score'  AND u.requirementValue <= s.best)
                  OR (u.requirementType = 'total_runs'  AND u.requirementValue <= s.runs)
                  OR (u.requirementType = 'total_score' AND u.requirementValue <= s.total))
                """, userId, userId);

        for (Map<String, Object> u : unlocked) {
            jdbc.update("INSERT IGNORE INTO user_unlocks (user_id, unlockableId) VALUES (?, ?)",
                    userId, u.get("unlockableId"));
        }
        return ResponseEntity.ok(Map.of("unlocked", unlocked));
    }

    @GetMapping("/unlocks")
    public ResponseEntity<?> myUnlocks(HttpSession session) {
        Integer userId = (Integer) session.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Not logged in."));
        }
        return ResponseEntity.ok(Map.of("unlocks", jdbc.queryForList("""
                SELECT u.code, u.name, u.type
                FROM user_unlocks x JOIN unlockables u ON u.unlockableId = x.unlockableId
                WHERE x.user_id = ?
                """, userId)));
    }
}