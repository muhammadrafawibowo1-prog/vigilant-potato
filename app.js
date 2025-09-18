import { initializeApp } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js";
import { getDatabase, ref, set, get, remove, onValue } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-database.js";

// Firebase config kamu
const firebaseConfig = {
  apiKey: "AIzaSyC1nZ6mRQ8e2UxGICljLujaUiLeS813tkY",
  authDomain: "starter-ed0c5.firebaseapp.com",
  projectId: "starter-ed0c5",
  storageBucket: "starter-ed0c5.firebasestorage.app",
  messagingSenderId: "749688487613",
  appId: "1:749688487613:web:66c53f3bb82bcf277801d4"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// UI Elements
const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const noteForm = document.getElementById("noteForm");
const notesList = document.getElementById("notesList");
const currentUserEl = document.getElementById("currentUser");
const loginSection = document.getElementById("loginSection");
const registerSection = document.getElementById("registerSection");
const appSection = document.getElementById("appSection");
const logoutBtn = document.getElementById("logoutBtn");

let currentUser = null;

// Flash message
function flash(msg){ alert(msg); }

// ===== Register =====
registerForm.addEventListener("submit", async e=>{
  e.preventDefault();
  const username = e.target.username.value;
  const password = e.target.password.value;

  const userRef = ref(db, `users/${username}`);
  const snapshot = await get(userRef);

  if(snapshot.exists()){
    flash("Username sudah digunakan");
    return;
  }

  await set(userRef, { username, password });
  flash("Akun berhasil dibuat. Silakan login");
});

// ===== Login =====
loginForm.addEventListener("submit", async e=>{
  e.preventDefault();
  const username = e.target.username.value;
  const password = e.target.password.value;

  const snapshot = await get(ref(db, `users/${username}`));
  if(!snapshot.exists() || snapshot.val().password !== password){
    flash("Username/password salah");
    return;
  }

  currentUser = username;
  flash("Login sukses");

  showApp();
});

// ===== Notes =====
noteForm.addEventListener("submit", e=>{
  e.preventDefault();
  const title = e.target.title.value;
  const body = e.target.body.value;
  const noteId = Date.now();
  set(ref(db, `users/${currentUser}/notes/${noteId}`), { title, body });
  e.target.reset();
});

// Load notes per user
function loadNotes(){
  const notesRef = ref(db, `users/${currentUser}/notes`);
  onValue(notesRef, snapshot=>{
    notesList.innerHTML = "";
    const notes = snapshot.val() || {};
    Object.keys(notes).forEach(id=>{
      const n = notes[id];
      const li = document.createElement("li");
      li.innerHTML = `<strong>${n.title}</strong><p>${n.body}</p>
        <button onclick="deleteNote('${id}')">Delete</button>`;
      notesList.appendChild(li);
    });
  });
}

window.deleteNote = function(id){
  remove(ref(db, `users/${currentUser}/notes/${id}`));
}

// ===== UI Handling =====
function showApp(){
  loginSection.classList.add("hidden");
  registerSection.classList.add("hidden");
  appSection.classList.remove("hidden");
  currentUserEl.textContent = currentUser;

  // Load notes setelah UI muncul
  loadNotes();

  // Console log semua user
  const usersRef = ref(db, "users");
  onValue(usersRef, snapshot=>{
    console.clear();
    snapshot.forEach(childSnap=>{
      console.log(childSnap.key, childSnap.val());
    });
  });
}

function showLogin(){
  loginSection.classList.remove("hidden");
  registerSection.classList.remove("hidden");
  appSection.classList.add("hidden");
}

// Logout
logoutBtn.addEventListener("click", ()=>{
  currentUser = null;
  showLogin();
  flash("Logout sukses");
});

// Init
showLogin();
