package com.example.demo;

import com.example.demo.Score;
import com.example.demo.ScoreRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/scores")
@CrossOrigin(origins = "*")
public class ScoreController {

    @Autowired//automatically injects score repository here
    private ScoreRepository scoreRepository;

    @GetMapping//fetches top 10 high scores
    public List<Score> getTopScores() {
        return scoreRepository.findTop10ByOrderByDistanceDesc();
    }

    @PostMapping //saves new player score when game ends
    public Score saveScore(@RequestBody Score newScore) {
        // saves the score object received from JavaScript into MySQL
        return scoreRepository.save(newScore);
    }
}
