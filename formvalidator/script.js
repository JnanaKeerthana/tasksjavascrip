const form = document.getElementById('form');
const email = document.getElementById('email');
const password = document.getElementById('password');
const phone = document.getElementById('phone');
const submitBtn = document.getElementById('submit-btn');

// Regex patterns
const patterns = {
    email: /^([a-z\d\.-]+)@([a-z\d-]+)\.([a-z]{2,8})(\.[a-z]{2,8})?$/,
    password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
    phone: /^\d{10}$/
};

// Error messages
const messages = {
    email: {
        pattern: "Please enter a valid email address (e.g., user@domain.com)",
        empty: "Email address is required"
    },
    password: {
        pattern: "Password must be at least 8 chars, incl. uppercase, lowercase, number & symbol",
        empty: "Password is required"
    },
    phone: {
        pattern: "Please enter a valid 10-digit phone number",
        empty: "Phone number is required"
    }
};

// State to track validity
const validityState = {
    email: false,
    password: false,
    phone: false
};

// Event Listeners
const inputs = [email, password, phone];

inputs.forEach(input => {
    input.addEventListener('input', (e) => {
        validate(e.target, patterns[e.target.id]);
        if (e.target.id === 'password') {
            updatePasswordStrength(e.target.value);
        }
        checkForm();
    });

    input.addEventListener('blur', (e) => {
        validate(e.target, patterns[e.target.id]);
        checkForm();
    });
});

// Validation function
function validate(field, regex) {
    const value = field.value.trim();
    const group = field.parentElement.parentElement;

    if (value === "") {
        showError(field, messages[field.id].empty);
        validityState[field.id] = false;
        return;
    }

    if (regex.test(value)) {
        showSuccess(field);
        validityState[field.id] = true;
    } else {
        showError(field, messages[field.id].pattern);
        validityState[field.id] = false;
    }
}

function showSuccess(input) {
    const formGroup = input.parentElement.parentElement;
    const errorDisplay = formGroup.querySelector('.error-message');

    formGroup.classList.remove('error');
    formGroup.classList.add('success');
    errorDisplay.innerText = '';
    errorDisplay.style.opacity = '0';
}

function showError(input, message) {
    const formGroup = input.parentElement.parentElement;
    const errorDisplay = formGroup.querySelector('.error-message');

    formGroup.classList.remove('success');
    formGroup.classList.add('error');
    errorDisplay.innerText = message;
    errorDisplay.style.opacity = '1';
}

function checkForm() {
    const allValid = Object.values(validityState).every(status => status === true);
    submitBtn.disabled = !allValid;
}

// Password Strength Meter
function updatePasswordStrength(value) {
    const strengthBarFill = document.querySelector('.strength-bar-fill');
    const strengthText = document.querySelector('.strength-text');

    let strength = 0;
    if (value.length >= 8) strength++;
    if (/[A-Z]/.test(value)) strength++;
    if (/[a-z]/.test(value)) strength++;
    if (/[0-9]/.test(value)) strength++;
    if (/[^A-Za-z0-9]/.test(value)) strength++;

    let color = '#e5e7eb';
    let width = '0%';
    let text = '';

    switch (strength) {
        case 0:
        case 1:
        case 2:
            color = '#ef4444'; // Red
            width = '33%';
            text = 'Weak';
            break;
        case 3:
        case 4:
            color = '#eab308'; // Yellow
            width = '66%';
            text = 'Medium';
            break;
        case 5:
            color = '#22c55e'; // Green
            width = '100%';
            text = 'Strong';
            break;
    }

    if (value.length === 0) {
        width = '0%';
        text = '';
    }

    strengthBarFill.style.backgroundColor = color;
    strengthBarFill.style.width = width;
    strengthText.innerText = text;
    strengthText.style.color = color;
}

form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!submitBtn.disabled) {
        alert('Form submitted successfully!');
        form.reset();

        // Reset visual state
        inputs.forEach(input => {
            const group = input.parentElement.parentElement;
            group.classList.remove('success', 'error');
            group.querySelector('.error-message').innerText = '';
            validityState[input.id] = false;
        });

        updatePasswordStrength('');
        checkForm();
    }
});
