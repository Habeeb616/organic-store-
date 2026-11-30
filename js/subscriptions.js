/* ---------------------------------------------------------
   KHUSHI DAIRY - VACATION & SUBSCRIPTION LOGIC
--------------------------------------------------------- */

function setVacation() {
    const start = document.getElementById("pauseStart").value;
    const end = document.getElementById("pauseEnd").value;

    if (!start || !end) {
        alert("Please select both start and end dates.");
        return;
    }

    const vacationData = { start, end, active: true };
    localStorage.setItem("dairy_vacation", JSON.stringify(vacationData));

    const message = encodeURIComponent(
        `*Vacation Alert* 🌴\nI would like to pause my subscriptions.\n*From:* ${start}\n*Until:* ${end}\nThank you!`
    );
    
    alert("Vacation mode saved! Opening WhatsApp to notify Khushi Dairy...");
    window.open(`https://wa.me/917411110984?text=${message}`, '_blank');
    
    checkVacationStatus();
}

function checkVacationStatus() {
    const data = JSON.parse(localStorage.getItem("dairy_vacation"));
    const btn = document.getElementById("clearVacBtn");
    
    if (data && data.active && btn) {
        btn.style.display = "block";
        document.getElementById("pauseStart").value = data.start;
        document.getElementById("pauseEnd").value = data.end;
    }
}

function clearVacation() {
    localStorage.removeItem("dairy_vacation");
    alert("Vacation mode cancelled. Deliveries will resume!");
    location.reload();
}

// Ensure the check runs when the script loads
document.addEventListener("DOMContentLoaded", checkVacationStatus);