// Учебная регистрация: данные хранятся только в этом браузере (localStorage)

function readData(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch (e) {
        return fallback;
    }
}

// Пароль не хранится открытым текстом, сохраняется только его хеш
async function hashPassword(password) {
    if (window.crypto && crypto.subtle) {
        const data = new TextEncoder().encode(password);
        const buffer = await crypto.subtle.digest('SHA-256', data);
        return Array.from(new Uint8Array(buffer))
            .map(b => b.toString(16).padStart(2, '0')).join('');
    }
    let hash = 5381;
    for (const ch of password) hash = (hash * 33 + ch.charCodeAt(0)) >>> 0;
    return String(hash);
}

function showMessage(text) {
    document.getElementById('message').textContent = text;
}

function value(id) {
    return document.getElementById(id).value;
}

const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async function (event) {
        event.preventDefault();
        const name = value('name').trim();
        const email = value('email').trim().toLowerCase();
        const password = value('password');
        const users = readData('users', []);

        if (!name) return showMessage('Введите имя');
        if (password !== value('password2')) return showMessage('Пароли не совпадают');
        if (users.some(u => u.email === email)) return showMessage('Этот email уже зарегистрирован');

        users.push({ name: name, email: email, password: await hashPassword(password) });
        try {
            localStorage.setItem('users', JSON.stringify(users));
            localStorage.setItem('currentUser', JSON.stringify({ name: name, email: email }));
        } catch (e) {
            return showMessage('Браузер не разрешает сохранить данные');
        }
        location.href = 'index.html';
    });
}

const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async function (event) {
        event.preventDefault();
        const email = value('email').trim().toLowerCase();
        const password = await hashPassword(value('password'));
        const user = readData('users', []).find(u => u.email === email && u.password === password);

        if (!user) return showMessage('Неверный email или пароль');
        localStorage.setItem('currentUser', JSON.stringify({ name: user.name, email: user.email }));
        location.href = 'index.html';
    });
}

// Меню на главной странице: вход/регистрация или имя и выход
const guestLinks = document.getElementById('guestLinks');
if (guestLinks) {
    const user = readData('currentUser', null);
    if (user) {
        guestLinks.hidden = true;
        document.getElementById('userLinks').hidden = false;
        document.getElementById('userName').textContent = '👤 ' + user.name;
        document.getElementById('logout').addEventListener('click', function (event) {
            event.preventDefault();
            localStorage.removeItem('currentUser');
            location.reload();
        });
    }
}
