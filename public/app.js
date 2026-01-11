const API_BASE = 'http://localhost:5000/api';

let token = null;
let allEmployees = []; 

const loginSection = document.getElementById('login-section');
const appSection = document.getElementById('app-section');

const loginForm = document.getElementById('login-form');
const loginMessage = document.getElementById('login-message');

const employeeForm = document.getElementById('employee-form');
const employeeTableBody = document.getElementById('employee-table-body');
const formTitle = document.getElementById('form-title');
const formMessage = document.getElementById('form-message');
const empIdInput = document.getElementById('employee-id');
const empNameInput = document.getElementById('emp-name');
const empEmailInput = document.getElementById('emp-email');
const empPositionInput = document.getElementById('emp-position');
const empSalaryInput = document.getElementById('emp-salary');
const cancelEditBtn = document.getElementById('cancel-edit-btn');
const logoutBtn = document.getElementById('logout-btn');

const searchInput = document.getElementById('search-input');

async function authFetch(url, options = {}) {
  if (!options.headers) options.headers = {};
  options.headers['Authorization'] = 'Bearer ' + token;
  options.headers['Content-Type'] = 'application/json';

  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginMessage.textContent = '';

  const username = document.getElementById('login-username').value;
  const password = document.getElementById('login-password').value;

  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json();
    if (!res.ok) {
      loginMessage.textContent = data.message || 'Login failed';
      return;
    }

    token = data.token;
    loginSection.classList.add('d-none');
    appSection.classList.remove('d-none');
    loadEmployees();
  } catch (err) {
    loginMessage.textContent = err.message;
  }
});

async function loadEmployees() {
  employeeTableBody.innerHTML = '';
  try {
    const employees = await authFetch(`${API_BASE}/employees`);
    allEmployees = employees;        
    renderEmployees(allEmployees);   
  } catch (err) {
    alert('Failed to load employees: ' + err.message);
  }
}

function renderEmployees(list) {
  employeeTableBody.innerHTML = '';
  list.forEach((emp) => addEmployeeRow(emp));
}

function addEmployeeRow(emp) {
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td>${emp.id}</td>
    <td>${emp.name}</td>
    <td>${emp.email}</td>
    <td>${emp.position}</td>
    <td>${emp.salary}</td>
    <td>
      <button class="btn btn-sm btn-primary me-1" data-action="edit" data-id="${emp.id}">Edit</button>
      <button class="btn btn-sm btn-danger" data-action="delete" data-id="${emp.id}">Delete</button>
    </td>
  `;
  employeeTableBody.appendChild(tr);
}

employeeForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  formMessage.textContent = '';

  const id = empIdInput.value;
  const payload = {
    name: empNameInput.value,
    email: empEmailInput.value,
    position: empPositionInput.value,
    salary: parseFloat(empSalaryInput.value),
  };

  try {
    if (id) {
      await authFetch(`${API_BASE}/employees/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    } else {
      // Create
      await authFetch(`${API_BASE}/employees`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    resetForm();
    await loadEmployees();
  } catch (err) {
    formMessage.textContent = err.message;
  }
});

employeeTableBody.addEventListener('click', async (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;

  const id = btn.getAttribute('data-id');
  const action = btn.getAttribute('data-action');

  if (action === 'edit') {
    try {
      const emp = await authFetch(`${API_BASE}/employees/${id}`);
      empIdInput.value = emp.id;
      empNameInput.value = emp.name;
      empEmailInput.value = emp.email;
      empPositionInput.value = emp.position;
      empSalaryInput.value = emp.salary;
      formTitle.textContent = 'Edit Employee';
      cancelEditBtn.classList.remove('d-none');
    } catch (err) {
      alert('Failed to load employee: ' + err.message);
    }
  } else if (action === 'delete') {
    if (!confirm('Delete this employee?')) return;
    try {
      await authFetch(`${API_BASE}/employees/${id}`, { method: 'DELETE' });
      await loadEmployees();
    } catch (err) {
      alert('Failed to delete: ' + err.message);
    }
  }
});

if (searchInput) {
  searchInput.addEventListener('input', () => {
    const term = searchInput.value.toLowerCase();
    const filtered = allEmployees.filter((emp) => {
      return (
        emp.name.toLowerCase().includes(term) ||
        emp.email.toLowerCase().includes(term) ||
        emp.position.toLowerCase().includes(term)
      );
    });
    renderEmployees(filtered);
  });
}

cancelEditBtn.addEventListener('click', () => {
  resetForm();
});

function resetForm() {
  empIdInput.value = '';
  employeeForm.reset();
  formTitle.textContent = 'Add Employee';
  cancelEditBtn.classList.add('d-none');
  formMessage.textContent = '';
}

logoutBtn.addEventListener('click', () => {
  token = null;
  appSection.classList.add('d-none');
  loginSection.classList.remove('d-none');
  loginForm.reset();
  loginMessage.textContent = '';
});
