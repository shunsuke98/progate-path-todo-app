type Task = {
  id: number;
  title: string;
  status: number;
};

export class Application {
  start = async (): Promise<void> => {
    const isTopPage = window.location.pathname === "/";

    const hasShownWelcomeMessage = localStorage.getItem(
      "hasShownWelcomeMessage",
    );

    if (isTopPage && hasShownWelcomeMessage !== "true") {
      alert("Welcome to TODO APP");

      localStorage.setItem("hasShownWelcomeMessage", "true");
    }

    await this.renderTasks();

    const formElement = document.querySelector(".form");
    const inputElement = document.querySelector(".form__title");
    const clearButtonElement = document.querySelector(".clear__btn");

    if (!(formElement instanceof HTMLFormElement)) return;
    if (!(inputElement instanceof HTMLInputElement)) return;
    if (!(clearButtonElement instanceof HTMLDivElement)) return;

    formElement.addEventListener("submit", async event => {
      event.preventDefault();

      const title = inputElement.value;

      if (title === "") return;

      await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({title}),
      });

      inputElement.value = "";

      await this.renderTasks();
    });

    clearButtonElement.addEventListener("click", async () => {
      const response = await fetch("/api/tasks/done", {
        method: "DELETE",
      });

      if (!response.ok) return;

      await this.renderTasks();
    });
  };

  private renderTasks = async (): Promise<void> => {
    const response = await fetch("/api/tasks");
    const tasks: Task[] = await response.json();

    const taskListElement = document.querySelector(".task-list");

    if (!taskListElement) return;

    taskListElement.innerHTML = "";

    for (const task of tasks) {
      const liElement = document.createElement("li");

      liElement.classList.add("task");

      if (task.status === 1) {
        liElement.classList.add("task--done");
      } else {
        liElement.classList.add("task--todo");
      }

      liElement.innerHTML = `
        <div class="task__btn"></div>
        <div data-test="task-title" class="task__title">${task.title}</div>
        `;
      const taskButtonElement = liElement.querySelector(".task__btn");

      if (task.status === 0 && taskButtonElement instanceof HTMLDivElement) {
        taskButtonElement.addEventListener("click", async () => {
          const response = await fetch(`/api/tasks/${task.id}`, {
            method: "PATCH",
          });

          if (!response.ok) return;

          await this.renderTasks();
        });
      }
      taskListElement.appendChild(liElement);
    }
  };
}
