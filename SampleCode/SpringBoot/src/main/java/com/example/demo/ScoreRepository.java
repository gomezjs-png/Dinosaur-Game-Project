package com.example.demo;

import com.example.demo.Score;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ScoreRepository extends JpaRepository<Score, Long> {
    // Fetches top 10 scores sorted by distance descending
    List<Score> findTop10ByOrderByDistanceDesc();
}
