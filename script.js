// Load saved data
let students = JSON.parse(localStorage.getItem("students") || "[]");
let attendance = JSON.parse(localStorage.getItem("attendance") || "[]");

// Save data in browser
function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
    localStorage.setItem("attendance", JSON.stringify(attendance));
}

// Safe HTML display
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Today's date
const today = new Date().toLocaleDateString("en-CA");
document.getElementById("attendanceDate").value = today;

// Add Student
document.getElementById("studentForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("studentName").value.trim();
    const roll = document.getElementById("rollNumber").value.trim();
    const course = document.getElementById("course").value.trim();

    if (!name || !roll || !course) {
        alert("Please fill all details!");
        return;
    }

    const duplicate = students.some(s =>
        s.roll.toLowerCase() === roll.toLowerCase()
    );

    if (duplicate) {
        alert("Roll Number already exists!");
        return;
    }

    students.push({
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        name: name,
        roll: roll,
        course: course
    });

    saveData();
    this.reset();

    alert("Student Added Successfully!");

    displayStudents();
    updateStudentOptions();
    updateDashboard();
    displayReport();
});

// Display Students
function displayStudents() {
    const table = document.getElementById("studentTable");
    const search = document.getElementById("searchStudent").value.toLowerCase();

    table.innerHTML = "";

    const filtered = students.filter(s =>
        s.name.toLowerCase().includes(search) ||
        s.roll.toLowerCase().includes(search)
    );

    if (filtered.length === 0) {
        table.innerHTML = '<tr><td colspan="4">No Students Found</td></tr>';
        return;
    }

    filtered.forEach(student => {
        table.innerHTML += `
            <tr>
                <td>${escapeHTML(student.roll)}</td>
                <td>${escapeHTML(student.name)}</td>
                <td>${escapeHTML(student.course)}</td>
                <td>
                    <button class="delete-btn"
                    onclick="deleteStudent('${student.id}')">Delete</button>
                </td>
            </tr>`;
    });
}

// Delete Student
function deleteStudent(id) {
    if (!confirm("Delete this student?")) return;

    students = students.filter(s => s.id !== id);
    attendance = attendance.filter(a => a.studentId !== id);

    saveData();
    displayStudents();
    displayAttendance();
    displayReport();
    updateStudentOptions();
    updateDashboard();
}

// Search Student
document.getElementById("searchStudent").addEventListener("input", displayStudents);

// Student Dropdown
function updateStudentOptions() {
    const select = document.getElementById("attendanceStudent");

    select.innerHTML = '<option value="">Select Student</option>';

    students.forEach(student => {
        const option = document.createElement("option");
        option.value = student.id;
        option.textContent = student.roll + " - " + student.name;
        select.appendChild(option);
    });
}

// Mark Attendance
document.getElementById("attendanceForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const studentId = document.getElementById("attendanceStudent").value;
    const date = document.getElementById("attendanceDate").value;
    const status = document.getElementById("attendanceStatus").value;

    if (!students.some(s => s.id === studentId)) {
        alert("Please select a student!");
        return;
    }

    if (!date || date > today) {
        alert("Please select a valid date!");
        return;
    }

    const existing = attendance.find(a =>
        a.studentId === studentId && a.date === date
    );

    if (existing) {
        existing.status = status;
        alert("Attendance Updated Successfully!");
    } else {
        attendance.push({
            studentId: studentId,
            date: date,
            status: status
        });
        alert("Attendance Marked Successfully!");
    }

    saveData();
    displayAttendance();
    displayReport();
    updateDashboard();
});

// Display Attendance
function displayAttendance() {
    const table = document.getElementById("attendanceTable");
    table.innerHTML = "";

    if (attendance.length === 0) {
        table.innerHTML = '<tr><td colspan="4">No Attendance Records</td></tr>';
        return;
    }

    attendance.slice().reverse().forEach(record => {
        const student = students.find(s => s.id === record.studentId);
        if (!student) return;

        table.innerHTML += `
            <tr>
                <td>${escapeHTML(student.roll)}</td>
                <td>${escapeHTML(student.name)}</td>
                <td>${escapeHTML(record.date)}</td>
                <td class="${record.status === "Present" ? "present" : "absent"}">
                    ${escapeHTML(record.status)}
                </td>
            </tr>`;
    });
}

// Attendance Report
function displayReport() {
    const table = document.getElementById("reportTable");
    table.innerHTML = "";

    if (students.length === 0) {
        table.innerHTML = '<tr><td colspan="5">No Student Records</td></tr>';
        return;
    }

    students.forEach(student => {
        const records = attendance.filter(a => a.studentId === student.id);

        const present = records.filter(a => a.status === "Present").length;
        const total = records.length;

        const percentage = total === 0 ? 0 : (present / total) * 100;

        table.innerHTML += `
            <tr>
                <td>${escapeHTML(student.roll)}</td>
                <td>${escapeHTML(student.name)}</td>
                <td>${present}</td>
                <td>${total}</td>
                <td>${percentage.toFixed(2)}%</td>
            </tr>`;
    });
}

// Dashboard Statistics
function updateDashboard() {
    const present = attendance.filter(a =>
        a.date === today && a.status === "Present"
    ).length;

    const absent = attendance.filter(a =>
        a.date === today && a.status === "Absent"
    ).length;

    document.getElementById("totalStudents").textContent = students.length;
    document.getElementById("presentToday").textContent = present;
    document.getElementById("absentToday").textContent = absent;
}

// Initialize Project
displayStudents();
updateStudentOptions();
displayAttendance();
displayReport();
updateDashboard();