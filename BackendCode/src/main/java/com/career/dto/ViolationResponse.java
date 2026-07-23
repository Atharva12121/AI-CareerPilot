package com.career.dto;

public class ViolationResponse {
    private boolean terminated;
    private String message;

    public ViolationResponse( boolean terminated, String message) {
        this.terminated = terminated;
        this.message = message;
    }

    public boolean isTerminated() { return terminated; }
    public String getMessage() { return message; }
}