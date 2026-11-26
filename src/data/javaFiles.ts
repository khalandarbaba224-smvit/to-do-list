import todoConsoleAppJava from '../../java-project/src/com/todoapp/TodoConsoleApp.java?raw';
import todoSwingAppJava from '../../java-project/src/com/todoapp/TodoSwingApp.java?raw';
import priorityJava from '../../java-project/src/com/todoapp/model/Priority.java?raw';
import taskJava from '../../java-project/src/com/todoapp/model/Task.java?raw';
import taskManagerJava from '../../java-project/src/com/todoapp/service/TaskManager.java?raw';
import readmeMd from '../../java-project/README.md?raw';

export interface JavaProjectFile {
  id: string;
  fileName: string;
  relativePath: string;
  packageName: string;
  role: string;
  language: 'java' | 'markdown';
  content: string;
}

export const JAVA_PROJECT_FILES: JavaProjectFile[] = [
  {
    id: 'console-app',
    fileName: 'TodoConsoleApp.java',
    relativePath: 'java-project/src/com/todoapp/TodoConsoleApp.java',
    packageName: 'com.todoapp',
    role: 'Interactive Console (CLI) menu runner using Scanner',
    language: 'java',
    content: todoConsoleAppJava,
  },
  {
    id: 'task-manager',
    fileName: 'TaskManager.java',
    relativePath: 'java-project/src/com/todoapp/service/TaskManager.java',
    packageName: 'com.todoapp.service',
    role: 'Service layer handling add, filter pending, complete, and delete operations',
    language: 'java',
    content: taskManagerJava,
  },
  {
    id: 'task-model',
    fileName: 'Task.java',
    relativePath: 'java-project/src/com/todoapp/model/Task.java',
    packageName: 'com.todoapp.model',
    role: 'Domain entity storing task ID, title, priority, due date, and completion state',
    language: 'java',
    content: taskJava,
  },
  {
    id: 'priority-enum',
    fileName: 'Priority.java',
    relativePath: 'java-project/src/com/todoapp/model/Priority.java',
    packageName: 'com.todoapp.model',
    role: 'Type-safe priority enum (HIGH, MEDIUM, LOW)',
    language: 'java',
    content: priorityJava,
  },
  {
    id: 'swing-app',
    fileName: 'TodoSwingApp.java',
    relativePath: 'java-project/src/com/todoapp/TodoSwingApp.java',
    packageName: 'com.todoapp',
    role: 'Desktop GUI entry point built with standard javax.swing components',
    language: 'java',
    content: todoSwingAppJava,
  },
  {
    id: 'readme',
    fileName: 'README.md',
    relativePath: 'java-project/README.md',
    packageName: 'Documentation',
    role: 'Project overview and javac / java compile and run instructions',
    language: 'markdown',
    content: readmeMd,
  },
];
