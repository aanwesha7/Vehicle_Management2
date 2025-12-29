const API_BASE_URL = 'http://localhost:8081/vehicles';

// DOM Elements
const vehicleForm = document.getElementById('vehicleForm');
const vehiclesList = document.getElementById('vehiclesList');
const messageDiv = document.getElementById('message');
const submitBtn = document.getElementById('submitBtn');

// Show message
function showMessage(text, type = 'info') {
    messageDiv.textContent = text;
    messageDiv.className = `alert alert-${type}`;
    messageDiv.style.display = 'block';

    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 3000);
}

// Fetch all vehicles
async function fetchVehicles() {
    try {
        const response = await fetch(API_BASE_URL);
        if (!response.ok) throw new Error('Failed to fetch vehicles');
        return await response.json();
    } catch (error) {
        console.error('Error:', error);
        showMessage('Error loading vehicles: ' + error.message, 'danger');
        return [];
    }
}

// Render vehicles list
function renderVehicles(vehicles) {
    if (vehicles.length === 0) {
        vehiclesList.innerHTML = `
            <div class="alert alert-warning">
                <i class="fas fa-info-circle"></i> No vehicles found. Add your first vehicle!
            </div>
        `;
        return;
    }

    let html = '';
    vehicles.forEach(vehicle => {
        html += `
            <div class="vehicle-item" id="vehicle-${vehicle.id}">
                <div class="row align-items-center">
                    <div class="col-md-6">
                        <h5><i class="fas fa-car"></i> ${vehicle.vehicleNumber}</h5>
                        <p class="mb-0"><i class="fas fa-user"></i> ${vehicle.ownerName}</p>
                    </div>
                    <div class="col-md-6 text-end">
                        <button class="btn btn-warning btn-sm btn-action" onclick="editVehicle(${vehicle.id})">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn btn-danger btn-sm btn-action" onclick="deleteVehicle(${vehicle.id})">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    vehiclesList.innerHTML = html;
}

// Load and display vehicles
async function loadVehicles() {
    const vehicles = await fetchVehicles();
    renderVehicles(vehicles);
}

// Add or Update vehicle
vehicleForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const vehicleId = document.getElementById('vehicleId').value;
    const vehicleNumber = document.getElementById('vehicleNumber').value.trim();
    const ownerName = document.getElementById('ownerName').value.trim();

    if (!vehicleNumber || !ownerName) {
        showMessage('Please fill all fields', 'warning');
        return;
    }

    const vehicleData = { vehicleNumber, ownerName };
    const url = vehicleId ? `${API_BASE_URL}/${vehicleId}` : API_BASE_URL;
    const method = vehicleId ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(vehicleData)
        });

        if (!response.ok) throw new Error('Operation failed');

        const result = await response.json();

        if (vehicleId) {
            showMessage(`Vehicle ${result.vehicleNumber} updated successfully!`, 'success');
        } else {
            showMessage(`Vehicle ${result.vehicleNumber} added successfully!`, 'success');
        }

        // Reset form
        vehicleForm.reset();
        document.getElementById('vehicleId').value = '';
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Add Vehicle';
        submitBtn.className = 'btn btn-success w-100';

        // Reload vehicles list
        loadVehicles();

    } catch (error) {
        console.error('Error:', error);
        showMessage('Error saving vehicle: ' + error.message, 'danger');
    }
});

// Edit vehicle
async function editVehicle(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/${id}`);
        if (!response.ok) throw new Error('Vehicle not found');

        const vehicle = await response.json();

        // Fill form with vehicle data
        document.getElementById('vehicleId').value = vehicle.id;
        document.getElementById('vehicleNumber').value = vehicle.vehicleNumber;
        document.getElementById('ownerName').value = vehicle.ownerName;

        // Change button
        submitBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Update Vehicle';
        submitBtn.className = 'btn btn-warning w-100';

        // Scroll to form
        document.getElementById('vehicleNumber').focus();

        showMessage(`Editing vehicle: ${vehicle.vehicleNumber}`, 'info');

    } catch (error) {
        console.error('Error:', error);
        showMessage('Error loading vehicle: ' + error.message, 'danger');
    }
}

// Delete vehicle
async function deleteVehicle(id) {
    if (!confirm('Are you sure you want to delete this vehicle?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Delete failed');

        showMessage('Vehicle deleted successfully!', 'success');
        loadVehicles();

    } catch (error) {
        console.error('Error:', error);
        showMessage('Error deleting vehicle: ' + error.message, 'danger');
    }
}

// Handle Enter key in form
document.getElementById('vehicleNumber').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        document.getElementById('ownerName').focus();
    }
});

document.getElementById('ownerName').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        vehicleForm.requestSubmit();
    }
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadVehicles();
});