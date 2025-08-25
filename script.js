// ✅ Supabase credentials
const SUPABASE_URL = "https://ngmzqggazwnkvxttqjum.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5nbXpxZ2dhendua3Z4dHRxanVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYwOTg1ODksImV4cCI6MjA3MTY3NDU4OX0.MePeryLHsezAz_NFyMrRSHnivsGxhYAtp-NR5SkonaY";

// Initialize Supabase client
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Select DOM elements
const visitForm = document.getElementById("visitForm");
const visitTableBody = document.querySelector("#visitTable tbody");

// Format date helper
function formatDate(dateString) {
  const options = { year: "numeric", month: "short", day: "numeric" };
  return new Date(dateString).toLocaleDateString("en-GB", options);
}

// Fetch all visits
async function fetchVisits() {
  const { data, error } = await supabaseClient
    .from("visits")
    .select("*")
    .order("id", { ascending: false });

  if (error) {
    console.error("Error fetching visits:", error.message);
    return;
  }

  visitTableBody.innerHTML = "";
  data.forEach((visit) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${visit.client_name}</td>
      <td>${visit.phone}</td>
      <td>${formatDate(visit.visit_date)}</td>
      <td>${visit.purpose}</td>
      <td>${visit.notes || "-"}</td>
      <td>
        <button class="action-btn" onclick="deleteVisit(${visit.id})">Delete</button>
      </td>
    `;
    visitTableBody.appendChild(row);
  });
}

// Add new visit
visitForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const newVisit = {
    client_name: document.getElementById("clientName").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    visit_date: document.getElementById("visitDate").value,
    purpose: document.getElementById("purpose").value.trim(),
    notes: document.getElementById("notes").value.trim()
  };

  if (!newVisit.client_name || !newVisit.phone || !newVisit.visit_date || !newVisit.purpose) {
    alert("⚠️ Please fill all required fields.");
    return;
  }

  const { error } = await supabaseClient.from("visits").insert([newVisit]);

  if (error) {
    console.error("Error adding visit:", error.message);
    alert("⚠️ Could not add visit. Check console.");
    return;
  }

  fetchVisits();
  visitForm.reset();
});

// Delete a visit with confirmation
async function deleteVisit(id) {
  if (!confirm("🗑️ Are you sure you want to delete this visit?")) return;

  const { error } = await supabaseClient.from("visits").delete().eq("id", id);
  if (error) {
    console.error("Error deleting visit:", error.message);
    alert("⚠️ Could not delete visit. Check console.");
    return;
  }
  fetchVisits();
}

// Initial load
fetchVisits();
