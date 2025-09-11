// Main client logic using Firebase Web modular SDK
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-app.js";
import {
  getFirestore, collection, addDoc, query, where, orderBy, getDocs, serverTimestamp
} from "https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js";
import {
  getStorage, ref as storageRef, uploadBytes, getDownloadURL
} from "https://www.gstatic.com/firebasejs/9.22.2/firebase-storage.js";
import {
  getAuth, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/9.22.2/firebase-auth.js";

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);
const auth = getAuth(app);

// ADMIN email - change if needed
const ADMIN_EMAIL = "katreddiadhisheshu@gmail.com";

// UI elements
const homeBtn = document.getElementById('homeBtn');
const browseBtn = document.getElementById('browseBtn');
const contactBtn = document.getElementById('contactBtn');
const adminBtn = document.getElementById('adminBtn');

const pages = {
  home: document.getElementById('home'),
  browse: document.getElementById('browse'),
  contact: document.getElementById('contact'),
  admin: document.getElementById('admin')
};

const yearSelect = document.getElementById('yearSelect');
const branchSelect = document.getElementById('branchSelect');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const materialsList = document.getElementById('materialsList');

const pdfModal = document.getElementById('pdfModal');
const pdfViewer = document.getElementById('pdfViewer');
const downloadLink = document.getElementById('downloadLink');
const closeModal = document.getElementById('closeModal');

const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const adminEmailDisplay = document.getElementById('adminEmailDisplay');
const uploadArea = document.getElementById('uploadArea');
const uploadForm = document.getElementById('uploadForm');
const uploadStatus = document.getElementById('uploadStatus');

const themeSelect = document.getElementById('themeSelect');
const quoteText = document.getElementById('quoteText');
const nextQuote = document.getElementById('nextQuote');

// Simple quotes array
const quotes = [
  "Success is the sum of small efforts repeated day in and day out.",
  "The future depends on what you do today. — Mahatma Gandhi",
  "Don't watch the clock; do what it does. Keep going.",
  "Study hard, and all good things will come.",
  "Strive for progress, not perfection."
];

// Theme handling
themeSelect.addEventListener('change', e => {
  document.documentElement.setAttribute('data-theme', e.target.value);
});

// Navigation
homeBtn.addEventListener('click', () => showPage('home'));
browseBtn.addEventListener('click', () => showPage('browse'));
contactBtn.addEventListener('click', () => showPage('contact'));
adminBtn.addEventListener('click', () => showPage('admin'));

function showPage(key){
  Object.values(pages).forEach(p => p.classList.add('hidden'));
  pages[key].classList.remove('hidden');
  window.scrollTo(0,0);
}

// Quotes
function randomQuote(){
  quoteText.textContent = quotes[Math.floor(Math.random()*quotes.length)];
}
nextQuote.addEventListener('click', randomQuote);
randomQuote();

// Load materials initially
let cachedMaterials = [];
async function loadMaterials(){
  materialsList.innerHTML = '<p class="muted">Loading materials...</p>';
  const q = query(collection(db, 'materials'), orderBy('createdAt','desc'));
  const snapshot = await getDocs(q);
  cachedMaterials = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  renderMaterials(cachedMaterials);
}

// Render material cards with view & download
function renderMaterials(list){
  if(!list.length){
    materialsList.innerHTML = '<p class="muted">No materials found for the selected filters.</p>';
    return;
  }
  materialsList.innerHTML = '';
  list.forEach(item => {
    const card = document.createElement('div');
    card.className = 'materialCard';
    const title = document.createElement('h4'); title.textContent = item.title;
    const meta = document.createElement('div'); meta.className = 'materialMeta';
    meta.textContent = `${item.year} • ${item.branch} • Uploaded by ${item.uploadedBy || 'unknown'}`;
    const actions = document.createElement('div'); actions.className = 'cardActions';

    const viewBtn = document.createElement('button'); viewBtn.className = 'button view'; viewBtn.textContent = 'View';
    viewBtn.addEventListener('click', () => openViewer(item.downloadUrl, item.title));

    const downloadBtn = document.createElement('a'); downloadBtn.className = 'button download'; downloadBtn.textContent = 'Download';
    downloadBtn.href = item.downloadUrl || '#';
    downloadBtn.setAttribute('download', '');
    downloadBtn.target = '_blank';

    actions.appendChild(viewBtn);
    actions.appendChild(downloadBtn);

    card.appendChild(title);
    card.appendChild(meta);
    if(item.description){
      const desc = document.createElement('div'); desc.textContent = item.description; desc.className='muted';
      card.appendChild(desc);
    }
    card.appendChild(actions);
    materialsList.appendChild(card);
  });
}

// Viewer
function openViewer(url, title){
  pdfViewer.src = url;
  downloadLink.href = url;
  downloadLink.textContent = `Download ${title}`;
  pdfModal.classList.remove('hidden');
}
closeModal.addEventListener('click', () => {
  pdfModal.classList.add('hidden');
  pdfViewer.src = '';
});

// Filtering & search
searchBtn.addEventListener('click', () => applyFilters());
yearSelect.addEventListener('change', () => applyFilters());
branchSelect.addEventListener('change', () => applyFilters());
searchInput.addEventListener('keyup', (e) => { if(e.key === 'Enter') applyFilters(); });

function applyFilters(){
  const year = yearSelect.value;
  const branch = branchSelect.value;
  const q = searchInput.value.trim().toLowerCase();

  let list = cachedMaterials.slice();
  if(year) list = list.filter(i => i.year === year);
  if(branch) list = list.filter(i => i.branch === branch);
  if(q) list = list.filter(i => i.title.toLowerCase().includes(q) || (i.description || '').toLowerCase().includes(q));
  renderMaterials(list);
}

// Admin auth & upload
loginBtn.addEventListener('click', async () => {
  const provider = new GoogleAuthProvider();
  try{
    await signInWithPopup(auth, provider);
  }catch(err){
    alert('Sign-in failed: ' + err.message);
  }
});logoutBtn.addEventListener('click', async () => {
  await signOut(auth);
});

onAuthStateChanged(auth, user => {
  if(user){
    adminEmailDisplay.textContent = `Signed in as ${user.email}`;
    logoutBtn.classList.remove('hidden');
    loginBtn.classList.add('hidden');
    // check admin
    if(user.email === ADMIN_EMAIL){
      uploadArea.classList.remove('hidden');
      adminEmailDisplay.textContent += ' (admin)';
    } else {
      uploadArea.classList.add('hidden');
      adminEmailDisplay.textContent += ' (not admin)';
    }
  } else {
    adminEmailDisplay.textContent = '';
    uploadArea.classList.add('hidden');
    logoutBtn.classList.add('hidden');
    loginBtn.classList.remove('hidden');
  }
});

// Upload flow
uploadForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const user = auth.currentUser;
  if(!user || user.email !== ADMIN_EMAIL){
    alert('You must be signed in as the admin to upload.');
    return;
  }
  const title = document.getElementById('title').value.trim();
  const year = document.getElementById('uploadYear').value;
  const branch = document.getElementById('uploadBranch').value;
  const description = document.getElementById('description').value.trim();
  const fileInput = document.getElementById('fileInput');
  if(!fileInput.files.length){ alert('Choose a PDF file'); return; }
  const file = fileInput.files[0];
  if(file.type !== 'application/pdf'){ alert('Please upload a PDF file.'); return; }

  try{
    uploadStatus.textContent = 'Uploading file to storage...';
    const timestamp = Date.now();
    const path = `materials/${year}/${branch}/${timestamp}_${file.name}`;
    const ref = storageRef(storage, path);
    await uploadBytes(ref, file);
    const downloadUrl = await getDownloadURL(ref);

    uploadStatus.textContent = 'Saving metadata to Firestore...';
    await addDoc(collection(db, 'materials'), {
      title, year, branch, description,
      storagePath: path,
      downloadUrl,
      uploadedBy: user.email,
      createdAt: serverTimestamp()
    });

    uploadStatus.textContent = 'Upload successful. Refreshing list...';
    uploadForm.reset();
    await loadMaterials();
    setTimeout(()=> uploadStatus.textContent = '', 2000);
  }catch(err){
    console.error(err);
    uploadStatus.textContent = 'Upload failed: ' + err.message;
  }
});

// Initial load
showPage('home');
loadMaterials();