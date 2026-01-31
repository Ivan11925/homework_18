// Функція для отримання всіх студентів
async function getStudents() {
  try {
    const response = await fetch("/students");
    const students = await response.json();
    renderStudents(students);
  } catch (error) {
    console.error("Error fetching students:", error);
  }
}

// Функція для відображення студентів у таблиці
function renderStudents(students) {
  const tbody = document.querySelector("#students-table tbody");
  tbody.innerHTML = "";
  students.forEach((student) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${student.id}</td>
      <td><input type="text" value="${student.name}"></td>
      <td><input type="number" value="${student.age}"></td>
      <td><input type="text" value="${student.course}"></td>
      <td><input type="text" value="${student.skills.join(", ")}"></td>
      <td><input type="email" value="${student.email}"></td>
      <td><input type="checkbox" ${student.isEnrolled ? "checked" : ""}></td>
      <td>
        <button class="update-btn" data-id="${student.id}">Оновити</button>
        <button class="delete-btn" data-id="${student.id}">Видалити</button>
      </td>
    `;
    tbody.appendChild(row);
  });

  // Додати обробники подій для кнопок оновлення та видалення
  document.querySelectorAll(".update-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const id = parseInt(e.target.dataset.id);
      const row = e.target.closest("tr");
      const inputs = row.querySelectorAll("input");
      const data = {
        name: inputs[0].value,
        age: parseInt(inputs[1].value),
        course: inputs[2].value,
        skills: inputs[3].value.split(",").map((s) => s.trim()),
        email: inputs[4].value,
        isEnrolled: inputs[5].checked,
      };
      updateStudent(id, data);
    });
  });

  document.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const id = parseInt(e.target.dataset.id);
      deleteStudent(id);
    });
  });
}

// Функція для додавання нового студента
async function addStudent(e) {
  e.preventDefault();
  const form = e.target;
  const data = {
    name: form.name.value,
    age: parseInt(form.age.value),
    course: form.course.value,
    skills: form.skills.value.split(",").map((s) => s.trim()),
    email: form.email.value,
    isEnrolled: form.isEnrolled.checked,
  };
  try {
    const response = await fetch("/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (response.ok) {
      getStudents(); // Оновити список
      form.reset();
    } else {
      console.error("Error adding student");
    }
  } catch (error) {
    console.error("Error:", error);
  }
}

// Функція для оновлення студента
async function updateStudent(id, data) {
  try {
    const response = await fetch(`/students/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (response.ok) {
      getStudents(); // Оновити список
    } else {
      console.error("Error updating student");
    }
  } catch (error) {
    console.error("Error:", error);
  }
}

// Функція для видалення студента
async function deleteStudent(id) {
  try {
    const response = await fetch(`/students/${id}`, {
      method: "DELETE",
    });
    if (response.ok) {
      getStudents(); // Оновити список
    } else {
      console.error("Error deleting student");
    }
  } catch (error) {
    console.error("Error:", error);
  }
}

// Додати обробники подій
document
  .getElementById("get-students-btn")
  .addEventListener("click", getStudents);
document
  .getElementById("add-student-form")
  .addEventListener("submit", addStudent);
