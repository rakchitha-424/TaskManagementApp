
const API_URL = "http://127.0.0.1:8000/api";

let token = localStorage.getItem("token");

function showLogin() {
    document.getElementById("registerSection").style.display = "none";
    document.getElementById("loginSection").style.display = "block";
}

function showRegister() {
    document.getElementById("loginSection").style.display = "none";
    document.getElementById("registerSection").style.display = "block";
}

async function registerUser(username, email, password) {
    const response = await fetch(`${API_URL}/register/`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ username, email, password })
    });

    return await response.json();
}

async function register() {
    const username = document.getElementById("registerUsername").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value;

    if (!username || !email || !password) {
        alert("Please fill all fields.");
        return;
    }

    try {
        const result = await registerUser(username, email, password);

        if (result.username) {
            alert("Registration successful! Please login.");
            showLogin();
        } else {
            alert(JSON.stringify(result));
        }
    } catch (error) {
        alert("Registration failed. Check your backend server.");
    }
}

async function loginUser(username, password) {
    try {
        const response = await fetch(`${API_URL}/login/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (response.ok) {
            token = data.token;
            localStorage.setItem("token", token);

            showDashboard();
            await loadTasks();
        } else {
            alert("Invalid username or password.");
        }
    } catch (error) {
        alert("Login failed. Check your backend server.");
    }
}

async function login() {
    const username = document.getElementById("loginUsername").value.trim();
    const password = document.getElementById("loginPassword").value;

    if (!username || !password) {
        alert("Please enter username and password.");
        return;
    }

    await loginUser(username, password);
}

function showDashboard() {
    document.getElementById("authSection").style.display = "none";
    document.getElementById("taskSection").style.display = "block";
}

function logout() {
    localStorage.removeItem("token");
    token = null;

    document.getElementById("taskSection").style.display = "none";
    document.getElementById("authSection").style.display = "block";

    showLogin();
}

async function loadTasks() {
    if (!token) return;

    try {
        const response = await fetch(`${API_URL}/tasks/`, {
            headers: {
                "Authorization": `Token ${token}`
            }
        });

        if (response.status === 401) {
            logout();
            alert("Please login again.");
            return;
        }

        if (!response.ok) {
            alert("Unable to load tasks.");
            return;
        }

        const tasks = await response.json();
        displayTasks(tasks);

    } catch (error) {
        alert("Could not connect to the backend.");
    }
}

function displayTasks(tasks) {
    const container = document.getElementById("tasksContainer");
    container.innerHTML = "";

    let pending = 0;
    let completed = 0;

    tasks.forEach(task => {
        if (task.completed) {
            completed++;
        } else {
            pending++;
        }

        const card = document.createElement("div");
        card.className = "task-card";

        const title = document.createElement("h3");
        title.textContent = task.title;

        const description = document.createElement("p");
        description.textContent = task.description;

        const date = document.createElement("p");
        date.textContent = `Due: ${task.due_date}`;

        const status = document.createElement("p");
        status.textContent = task.completed ? "Completed" : "Pending";

        const completeButton = document.createElement("button");
        completeButton.textContent = task.completed ? "Undo" : "Complete";
        completeButton.onclick = () => updateTask(task.id, !task.completed);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.onclick = () => deleteTask(task.id);

        card.append(title, description, date, status, completeButton, deleteButton);
        container.appendChild(card);
    });

    document.getElementById("pendingCount").textContent = pending;
    document.getElementById("completedCount").textContent = completed;

    if (tasks.length === 0) {
        container.textContent = "No tasks added yet.";
    }
}

async function addTask() {
    const title = document.getElementById("taskTitle").value.trim();
    const description = document.getElementById("taskDescription").value.trim();
    const due_date = document.getElementById("taskDate").value;

    if (!title || !due_date) {
        alert("Please enter a title and due date.");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/tasks/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Token ${token}`
            },
            body: JSON.stringify({ title, description, due_date })
        });

        if (response.ok) {
            document.getElementById("taskTitle").value = "";
            document.getElementById("taskDescription").value = "";
            document.getElementById("taskDate").value = "";

            await loadTasks();
        } else {
            alert("Could not add task.");
        }
    } catch (error) {
        alert("Error connecting to backend.");
    }
}

async function updateTask(id, completed) {
    const response = await fetch(`${API_URL}/tasks/${id}/`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Token ${token}`
        },
        body: JSON.stringify({ completed })
    });

    if (response.ok) {
        await loadTasks();
    } else {
        alert("Could not update task.");
    }
}

async function deleteTask(id) {
    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    const response = await fetch(`${API_URL}/tasks/${id}/`, {
        method: "DELETE",
        headers: {
            "Authorization": `Token ${token}`
        }
    });

    if (response.ok) {
        await loadTasks();
    } else {
        alert("Could not delete task.");
    }
}

document.getElementById("addTaskBtn").addEventListener("click", () => {
    if (!token) {
        alert("Please login first.");
        return;
    }

    addTask();
});

if (token) {
    showDashboard();
    loadTasks();
}
