package com.todoapp.model;

/**
 * Represents the priority level of a To-Do task.
 */
public enum Priority {
    HIGH("High"),
    MEDIUM("Medium"),
    LOW("Low");

    private final String label;

    Priority(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public static Priority fromInput(String input) {
        if (input == null) {
            return MEDIUM;
        }
        switch (input.trim().toUpperCase()) {
            case "1":
            case "H":
            case "HIGH":
                return HIGH;
            case "3":
            case "L":
            case "LOW":
                return LOW;
            default:
                return MEDIUM;
        }
    }
}
