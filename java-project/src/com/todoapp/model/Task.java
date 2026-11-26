package com.todoapp.model;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * Domain model representing a single To-Do task.
 */
public class Task {
    private static final DateTimeFormatter CREATED_FORMAT =
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private final int id;
    private String title;
    private String description;
    private Priority priority;
    private LocalDate dueDate;
    private boolean completed;
    private final LocalDateTime createdAt;

    public Task(int id, String title, String description, Priority priority, LocalDate dueDate) {
        this.id = id;
        this.title = title;
        this.description = description == null ? "" : description.trim();
        this.priority = priority == null ? Priority.MEDIUM : priority;
        this.dueDate = dueDate;
        this.completed = false;
        this.createdAt = LocalDateTime.now();
    }

    public int getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        if (title != null && !title.trim().isEmpty()) {
            this.title = title.trim();
        }
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description == null ? "" : description.trim();
    }

    public Priority getPriority() {
        return priority;
    }

    public void setPriority(Priority priority) {
        if (priority != null) {
            this.priority = priority;
        }
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public void setDueDate(LocalDate dueDate) {
        this.dueDate = dueDate;
    }

    public boolean isCompleted() {
        return completed;
    }

    public void markCompleted() {
        this.completed = true;
    }

    public void markPending() {
        this.completed = false;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public String getStatusLabel() {
        return completed ? "Completed" : "Pending";
    }

    @Override
    public String toString() {
        String due = (dueDate != null) ? dueDate.toString() : "No due date";
        return String.format(
                "[#%d] %-9s | %-6s | %s (Due: %s, Created: %s)",
                id,
                getStatusLabel(),
                priority.getLabel(),
                title,
                due,
                createdAt.format(CREATED_FORMAT)
        );
    }
}
