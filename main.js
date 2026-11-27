class Student {

    // Private Fields
    #id;
    #name;
    #grades;
    #attendance;

    constructor(name, grades, attendance) {

        this.#id = Date.now();

        this.name = name;
        this.grades = grades;
        this.attendance = attendance;
    }

    // Name Setter
    set name(value) {

        if (!value || value.trim() === "") {
            throw new Error("من فضلك أدخل اسم الطالب");
        }

        this.#name = value.trim();
    }

    get name() {
        return this.#name;
    }

    // Grades Setter
    set grades(value) {

        if (!Array.isArray(value) || value.length !== 3) {
            throw new Error("يجب إدخال درجات المواد الثلاث");
        }

        const validatedGrades = value.map(grade => {

            if (grade === "" || grade === null ||
                grade === undefined) {
                throw new Error("جميع الدرجات مطلوبة");
            }

            const number = Number(grade);

            if (!Number.isFinite(number) ||
                number < 0 || number > 100) {
                throw new Error("الدرجات يجب أن تكون بين 0 و100");
            }

            return number;
        });

        this.#grades = validatedGrades;
    }

    get grades() {
        return [...this.#grades];
    }

    // Attendance Setter
    set attendance(value) {

        if (value === "" || value === null ||
            value === undefined) {
            throw new Error("من فضلك أدخل نسبة الحضور");
        }

        const number = Number(value);

        if (!Number.isFinite(number) ||
            number < 0 || number > 100) {
            throw new Error("نسبة الحضور يجب أن تكون بين 0 و100");
        }

        this.#attendance = number;
    }

    get attendance() {
        return this.#attendance;
    }

    // Calculate Average
    calculateAverage() {

        const total = this.#grades.reduce(
            (sum, grade) => sum + grade, 0
        );

        return total / this.#grades.length;
    }

    // Get Letter Grade
    getGrade() {

        const average = this.calculateAverage();

        if (average >= 90) return "A";
        if (average >= 80) return "B";
        if (average >= 70) return "C";
        if (average >= 60) return "D";
        if (average >= 50) return "E";

        return "F";
    }

    // Get Final Result
    getResult() {

        if (
            this.calculateAverage() >= 50 &&
            this.#attendance >= 75
        ) {
            return "ناجح";
        }

        return "راسب";
    }
}


const studentsList = [];

const studentNameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");

const addStudentButton = document.getElementById("addStudent");
const mercyButton = document.getElementById("mercyButton");

const errorBox = document.getElementById("errorBox");
const studentsContainer = document.getElementById("studentsContainer");
const reportBox = document.getElementById("reportBox");

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };
        return entities[character];
    });
}

function displayStudents() {
    studentsContainer.innerHTML = studentsList.map(student => `
        <div class="student-item">
            <h5>اسم الطالب: ${escapeHTML(student.name)}</h5>
            <p>الدرجات: ${student.grades.join(" - ")}</p>
            <p>المتوسط: ${student.calculateAverage().toFixed(2)}</p>
            <p>التقدير: ${student.getGrade()}</p>
            <p>الحضور: ${student.attendance}%</p>
            <p>النتيجة: ${student.getResult()}</p>
        </div>
    `).join("");
}

addStudentButton.addEventListener("click", function () {
    try {
        const name = studentNameInput.value;

        const grades = [
            grade1Input.value,
            grade2Input.value,
            grade3Input.value
        ];

        const attendance = attendanceInput.value;

        const student = new Student(name, grades, attendance);

        studentsList.push(student);

        displayStudents();

        errorBox.textContent = "";
        errorBox.classList.add("d-none");

        studentNameInput.value = "";
        grade1Input.value = "";
        grade2Input.value = "";
        grade3Input.value = "";
        attendanceInput.value = "";

        reportBox.innerHTML = "";

    } catch (error) {
        errorBox.textContent = error.message;
        errorBox.classList.remove("d-none");
    }
});

mercyButton.addEventListener("click", function () {
    const strugglingStudents = studentsList.filter(student => {
        const average = student.calculateAverage();
        return average >= 40 && average <= 49;
    });

    if (strugglingStudents.length === 0) {
        reportBox.innerHTML = `
            <div class="alert alert-info">
                لا يوجد طلاب متعثرون يحتاجون إلى لجنة الرأفة.
            </div>
        `;
        return;
    }

    const mercyResults = strugglingStudents.map(student => ({
        name: student.name,
        oldAverage: student.calculateAverage(),
        newAverage: student.calculateAverage() + 5
    }));

    const totalAverages = mercyResults.reduce(
        (sum, student) => sum + student.newAverage, 0
    );

    const generalAverage = totalAverages / mercyResults.length;

    reportBox.innerHTML = `
        <div class="alert alert-success">
            <h4>التقرير النهائي للجنة الرأفة</h4>

            <p>عدد الطلاب المتعثرين: ${mercyResults.length}</p>

            ${mercyResults.map(student => `
                <div class="report-item">
                    <p>اسم الطالب: ${escapeHTML(student.name)}</p>
                    <p>المتوسط قبل الرأفة: ${student.oldAverage.toFixed(2)}</p>
                    <p>المتوسط بعد الرأفة: ${student.newAverage.toFixed(2)}</p>
                </div>
            `).join("")}

            <h5>
                المتوسط العام بعد الرأفة:
                ${generalAverage.toFixed(2)}
            </h5>
        </div>
    `;
});