package com.example.demo;

import jakarta.persistence.*;


@Entity //tells hibernate that this class is with a database
@Table(name = "scores") //mapes this class to 'scores' in database
public class Score {

    @Id //the primary key
    @GeneratedValue(strategy = GenerationType.IDENTITY) //autoincrements ID
    private Long id;

    @Column(nullable = false)//player name cant be null
    private String player;

    @Column(nullable = false)//distance can not be null
    private int distance;

    private String time;

    //default constructor
    public Score(){

    }

    //constructor for new score object
    public Score(String player, int distance, String time) {
        this.player = player;
        this.distance = distance;
        this.time = time;
    }

    // Getters and Setters
    public Long getId() {
        return id; }

    public void setId(Long id) {
        this.id = id; }

    public String getPlayer() {
        return player; }

    public void setPlayer(String player) {
        this.player = player; }

    public int getDistance() {
        return distance; }

    public void setDistance(int distance) {
        this.distance = distance; }

    public String getTime() {
        return time; }

    public void setTime(String time) {
        this.time = time; }

}
