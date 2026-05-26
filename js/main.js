document.addEventListener("DOMContentLoaded", () => {
    
    const themeToggle = document.getElementById("themeToggle");
    const themeIcon = document.getElementById("themeIcon");
    const htmlElement = document.documentElement;

    // Проверяем, сохранил ли пользователь тему ранее
    const savedTheme = localStorage.getItem("theme") || "light";
    setTheme(savedTheme);

    themeToggle.addEventListener("click", () => {
        const currentTheme = htmlElement.getAttribute("data-bs-theme");
        const newTheme = currentTheme === "dark" ? "light" : "dark";
        setTheme(newTheme);
    });

    function setTheme(theme) {
        htmlElement.setAttribute("data-bs-theme", theme);
        localStorage.setItem("theme", theme);
        
        if (theme === "dark") {
            themeIcon.className = "bi bi-sun-fill text-warning";
        } else {
            themeIcon.className = "bi bi-moon-stars-fill text-primary";
        }
    }


    const ff = new Freezeframe('.freezeframe', {
        trigger: 'hover', 
        overlay: true     
    });
});

let cart = JSON.parse(localStorage.getItem('web_sandbox_cart')) || [];

// Находим элементы интерфейса
const cartCountEl = document.getElementById('cartCount');
const cartItemsListEl = document.getElementById('cartItemsList');
const cartTotalEl = document.getElementById('cartTotal');
const clearCartBtn = document.getElementById('clearCartBtn');

// Функция для сохранения состояния корзины и её обновления на экране
function updateCartUI() {
    // 1. Сохраняем в LocalStorage
    localStorage.setItem('web_sandbox_cart', JSON.stringify(cart));
    
    // 2. Считаем общее количество предметов для счетчика на кнопке
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountEl.textContent = totalItems;
    
    // 3. Очищаем контейнер в HTML перед перерисовкой
    cartItemsListEl.innerHTML = '';
    
    if (cart.length === 0) {
        cartItemsListEl.innerHTML = '<p class="text-muted text-center py-5">Корзина пуста</p>';
        cartTotalEl.textContent = '0 ₽';
        return;
    }
    
    // 4. Рендерим товары, если они есть
    let totalPrice = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        totalPrice += itemTotal;
        
        const itemHtml = `
            <div class="card mb-3 border-0 bg-body-secondary">
                <div class="row g-0 align-items-center p-2">
                    <div class="col-3">
                        <img src="${item.img}" class="img-fluid rounded" alt="${item.title}">
                    </div>
                    <div class="col-7 px-2">
                        <div class="fw-bold text-truncate small">${item.title}</div>
                        <div class="text-muted small">${item.price} ₽ x ${item.quantity}</div>
                    </div>
                    <div class="col-2 text-end">
                        <button class="btn btn-sm text-danger remove-item-btn" data-id="${item.id}" title="Удалить">
                            <i class="bi bi-trash3"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        cartItemsListEl.insertAdjacentHTML('beforeend', itemHtml);
    });
    
    // Выводим итоговую сумму (форматируем красиво с пробелами)
    cartTotalEl.textContent = totalPrice.toLocaleString() + ' ₽';
}

// Слушатель кликов по кнопкам "В корзину" (Делегирование событий)
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('add-to-cart-btn') || e.target.closest('.add-to-cart-btn')) {
        const btn = e.target.classList.contains('add-to-cart-btn') ? e.target : e.target.closest('.add-to-cart-btn');
        
        const id = btn.dataset.id;
        const title = btn.dataset.title;
        const price = parseInt(btn.dataset.price);
        const img = btn.dataset.img;
        
        // Проверяем, есть ли уже такой товар в корзине
        const existingItem = cart.find(item => item.id === id);
        
        if (existingItem) {
            existingItem.quantity += 1; // увеличиваем количество
        } else {
            cart.push({ id, title, price, img, quantity: 1 }); // добавляем новый объект
        }
        
        updateCartUI();
        

    }
});

// Слушатель кликов для удаления ОДНОГО товара
cartItemsListEl.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('.remove-item-btn');
    if (removeBtn) {
        const id = removeBtn.dataset.id;
        // Фильтруем массив, выкидывая элемент с этим id
        cart = cart.filter(item => item.id !== id);
        updateCartUI();
    }
});

// Слушатель клика для ПОЛНОЙ ОЧИСТКИ корзины
clearCartBtn.addEventListener('click', () => {
    if (cart.length > 0) {
        cart = []; // обнуляем массив
        updateCartUI();
    }
});

// Первичный рендер корзины при загрузке страницы (чтобы восстановить данные из LocalStorage)
updateCartUI();