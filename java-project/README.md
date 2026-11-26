# Java Mini Project: To-Do List Application

A clean, object-oriented Java application built with standard JDK packages (`java.util`, `java.time`, `javax.swing`). No external libraries or build tools are required.

## Core Features
1. **Add Tasks** — Create tasks with title, optional description, priority (`HIGH`, `MEDIUM`, `LOW`), and optional due date (`YYYY-MM-DD`).
2. **View Pending Tasks** — Filter and list only incomplete tasks, or view all tasks together.
3. **Mark Tasks as Completed** — Update any pending task's status to `Completed` by ID or row selection.
4. **Delete Tasks** — Permanently remove tasks by ID or row selection.

## Project Structure
```
java-project/
├── README.md
└── src/
    └── com/
        └── todoapp/
            ├── TodoConsoleApp.java      # Interactive CLI menu runner
            ├── TodoSwingApp.java        # Desktop GUI using Java Swing
            ├── model/
            │   ├── Priority.java        # Priority enum (HIGH, MEDIUM, LOW)
            │   └── Task.java            # Task entity & formatting
            └── service/
                └── TaskManager.java     # Core CRUD & pending/completed queries
```

## How to Compile and Run

### 1. Compile all Java files
```bash
mkdir -p out
javac -d out src/com/todoapp/model/*.java src/com/todoapp/service/*.java src/com/todoapp/*.java
```

### 2. Run the Console (CLI) Version
```bash
java -cp out com.todoapp.TodoConsoleApp
```

### 3. Run the Desktop (Swing GUI) Version
```bash
java -cp out com.todoapp.TodoSwingApp
```
