const GOAL = 6000000;
const SAVE_KEY = 'sladenyshIdleSave';

let money = 0;
let totalEarned = 0;
let incomePerSecond = 0;
let clickPower = 10;
let activeEvent = null;

const upgrades = [
  { id: 'boots', name: 'Рабочие ботинки', image: 'assets/botinki.png', basePrice: 150, price: 150, income: 1, owned: 0 },
  { id: 'thermos', name: 'Новый термос', image: 'assets/termos.png', basePrice: 700, price: 700, income: 5, owned: 0 },
  { id: 'sanya', name: 'Напарник Саня', image: 'assets/sanya.png', basePrice: 2500, price: 2500, income: 15, owned: 0 },
  { id: 'bus', name: 'Вахтовый автобус', image: 'assets/bus.png', basePrice: 9000, price: 9000, income: 50, owned: 0 },
  { id: 'drill', name: 'Буровая установка', image: 'assets/ekskavator.png', basePrice: 45000, price: 45000, income: 250, owned: 0 },
  { id: 'north', name: 'Северный объект', image: 'assets/object.png', basePrice: 180000, price: 180000, income: 1000, owned: 0 },
  { id: 'tower', name: 'Нефтяная вышка', image: 'assets/vyshka.png', basePrice: 850000, price: 850000, income: 5000, owned: 0 },
  { id: 'oil', name: 'Сладёныш Ойл', image: 'assets/oil.png', basePrice: 3200000, price: 3200000, income: 50000, owned: 0 }
];

const purchases = [
  { id: 'pizza', itemId: 'item-pizza', name: 'Пицца', image: 'assets/pizza.png', price: 800, bought: 0, text: 'Пицца пахнет победой и сыром.' },
  { id: 'game', itemId: 'item-game', name: 'Новая игра', image: 'assets/game.png', price: 2500, bought: 0, text: 'Теперь смена короче хотя бы в голове.' },
  { id: 'fishing', itemId: 'item-fishing', name: 'Рыбалка', image: 'assets/rybalka.png', price: 5000, bought: 0, text: 'Карась не пойман, но душа отдохнула.' },
  { id: 'nature', itemId: 'item-nature', name: 'Поездка на природу', image: 'assets/priroda.png', price: 12000, bought: 0, text: 'Мох одобряет этот финансовый выбор.' },
  { id: 'bike', itemId: 'item-bike', name: 'Велосипед', image: 'assets/velik.png', price: 45000, bought: 0, text: 'До магазина теперь как ветер.' },
  { id: 'car', itemId: 'item-car', name: 'Машина', image: 'assets/car.png', price: 650000, bought: 0, text: 'Сладёныш сигналит мечте.' },
  { id: 'furniture', itemId: 'item-furniture', name: 'Мебель для будущей квартиры', image: 'assets/mebel.png', price: 180000, bought: 0, text: 'Стул уже почти прописался.' },
  { id: 'computer', itemId: 'item-computer', name: 'Компьютер', image: 'assets/comp.png', price: 130000, bought: 0, text: 'Для важных таблиц и не только.' }
];

const achievements = [
  { id: 'firstShift', name: 'Первая вахта', image: 'assets/d1.png', description: 'Заработать 10 000 ₽', unlocked: false, check: () => totalEarned >= 10000 },
  { id: 'pizzaFan', name: 'Любитель пиццы', image: 'assets/d2.png', description: 'Купить пиццу 5 раз', unlocked: false, check: () => getPurchase('pizza').bought >= 5 },
  { id: 'almostHome', name: 'Почти дома', image: 'assets/d3.png', description: 'Накопить 3 000 000 ₽', unlocked: false, check: () => money >= 3000000 },
  { id: 'homeBought', name: 'Квартира куплена', image: 'assets/d4.png', description: 'Накопить 6 000 000 ₽', unlocked: false, check: () => money >= GOAL },
  { id: 'oilBoss', name: 'Сладёныш Ойл', image: 'assets/d5.png', description: 'Купить финальное улучшение', unlocked: false, check: () => getUpgrade('oil').owned > 0 }
];

const randomEvents = [
  { title: 'Steam распродажа', description: 'Скидки такие, что даже термос задумался.', amount: -3500, acceptText: 'Куплено. Библиотека растёт.' },
  { title: 'Друг зовёт на шашлыки', description: 'Саня говорит, что мясо само себя не съест.', amount: -2500, acceptText: 'Шашлык принят, бюджет слегка вздохнул.' },
  { title: 'Захотелось суши', description: 'Сладёныш смотрит на роллы как на инвестицию в радость.', amount: -1800, acceptText: 'Суши исчезли быстрее зарплаты.' },
  { title: 'Позвали на рыбалку', description: 'Тишина, река, надежда на огромную щуку.', amount: -1200, acceptText: 'Рыба смеётся, Сладёныш отдыхает.' },
  { title: 'Сломались ботинки', description: 'Левый ботинок решил уйти в самостоятельную жизнь.', amount: -5000, acceptText: 'Ботинки снова в строю.' },
  { title: 'Нашёл подработку', description: 'Короткая халтура, честные деньги, довольный Сладёныш.', amount: 12000, acceptText: 'Подработка принесла приятный бонус.' }
];

const moneyText = document.getElementById('moneyText');
const incomeText = document.getElementById('incomeText');
const goalText = document.getElementById('goalText');
const apartmentProgressText = document.getElementById('apartmentProgressText');
const apartmentProgressBar = document.getElementById('apartmentProgressBar');
const apartmentImage = document.getElementById('apartmentImage');
const apartmentHint = document.getElementById('apartmentHint');
const upgradesList = document.getElementById('upgradesList');
const purchasesList = document.getElementById('purchasesList');
const achievementsList = document.getElementById('achievementsList');
const achievementCount = document.getElementById('achievementCount');
const messageText = document.getElementById('messageText');
const moneyButton = document.getElementById('moneyButton');
const floatingTexts = document.getElementById('floatingTexts');
const resetButton = document.getElementById('resetButton');
const eventModal = document.getElementById('eventModal');
const eventTitle = document.getElementById('eventTitle');
const eventDescription = document.getElementById('eventDescription');
const acceptEventButton = document.getElementById('acceptEventButton');
const declineEventButton = document.getElementById('declineEventButton');

function formatMoney(value) {
  return Math.floor(value).toLocaleString('ru-RU') + ' ₽';
}

function getUpgrade(id) {
  return upgrades.find(upgrade => upgrade.id === id);
}

function getPurchase(id) {
  return purchases.find(purchase => purchase.id === id);
}

function addMoney(amount) {
  money += amount;

  if (amount > 0) {
    totalEarned += amount;
  }

  if (money < 0) {
    money = 0;
  }

  checkAchievements();
  updateStats();
  saveGame();
}

function calculateIncome() {
  incomePerSecond = upgrades.reduce((sum, upgrade) => sum + upgrade.income * upgrade.owned, 0);
}

function renderUpgrades() {
  upgradesList.innerHTML = '';

  upgrades.forEach(upgrade => {
    const item = document.createElement('div');
    item.className = 'shop-item';

    item.innerHTML = `
      <img class="shop-icon" src="${upgrade.image}" alt="">
      <div>
        <span class="item-name">${upgrade.name}</span>
        <span class="item-meta">+${formatMoney(upgrade.income)}/сек · куплено: ${upgrade.owned}</span>
        <span class="item-meta">Цена: ${formatMoney(upgrade.price)}</span>
      </div>
      <button type="button" ${money < upgrade.price ? 'disabled' : ''}>Купить</button>
    `;

    item.querySelector('button').addEventListener('click', () => buyUpgrade(upgrade.id));
    upgradesList.appendChild(item);
  });
}

function renderPurchases() {
  purchasesList.innerHTML = '';

  purchases.forEach(purchase => {
    const item = document.createElement('div');
    item.className = 'shop-item';

    item.innerHTML = `
      <img class="shop-icon" src="${purchase.image}" alt="">
      <div>
        <span class="item-name">${purchase.name}</span>
        <span class="item-meta">Куплено: ${purchase.bought}</span>
        <span class="item-meta">Цена: ${formatMoney(purchase.price)}</span>
      </div>
      <button type="button" ${money < purchase.price ? 'disabled' : ''}>Взять</button>
    `;

    item.querySelector('button').addEventListener('click', () => buyPurchase(purchase.id));
    purchasesList.appendChild(item);
  });
}

function renderAchievements() {
  achievementsList.innerHTML = '';

  achievements.forEach(achievement => {
    const item = document.createElement('div');
    item.className = 'achievement' + (achievement.unlocked ? ' unlocked' : '');
    item.innerHTML = `
      <img class="achievement-icon" src="${achievement.image}" alt="">
      <div>
        <strong>${achievement.unlocked ? '✓ ' : ''}${achievement.name}</strong>
        <span class="item-meta">${achievement.description}</span>
      </div>
    `;
    achievementsList.appendChild(item);
  });

  const unlocked = achievements.filter(achievement => achievement.unlocked).length;
  achievementCount.textContent = `${unlocked}/${achievements.length}`;
}

function updateStats() {
  calculateIncome();

  const progress = Math.min(money / GOAL, 1);
  const percent = Math.floor(progress * 100);

  moneyText.textContent = formatMoney(money);
  incomeText.textContent = formatMoney(incomePerSecond) + '/сек';
  goalText.textContent = percent + '%';
  apartmentProgressText.textContent = `${formatMoney(money)} / ${formatMoney(GOAL)}`;
  apartmentProgressBar.style.width = `${percent}%`;

  updateApartmentVisual(progress);
  renderUpgrades();
  renderPurchases();
}

function updateApartmentVisual(progress) {
  let image = 'assets/kv1.png';

  if (progress >= 1) {
    image = 'assets/kv5.png';
    apartmentHint.textContent = 'Ключи на столе. Сладёныш официально дома!';
  } else if (progress >= 0.75) {
    image = 'assets/kv4.png';
    apartmentHint.textContent = 'Уже почти можно мерить диван по стене.';
  } else if (progress >= 0.5) {
    image = 'assets/kv3.png';
    apartmentHint.textContent = 'Половина пути пройдена. Обои уже выбирают тебя.';
  } else if (progress >= 0.2) {
    image = 'assets/kv2.png';
    apartmentHint.textContent = 'У мечты появились стены и вид из окна.';
  } else {
    apartmentHint.textContent = 'Пока это мечта, но уже с фундаментом.';
  }

  apartmentImage.src = image;
}

function buyUpgrade(id) {
  const upgrade = getUpgrade(id);

  if (!upgrade || money < upgrade.price) {
    return;
  }

  money -= upgrade.price;
  upgrade.owned += 1;
  upgrade.price = Math.ceil(upgrade.basePrice * Math.pow(1.35, upgrade.owned));

  showMessage(`${upgrade.name}: доход стал бодрее.`);
  checkAchievements();
  updateStats();
  saveGame();
}

function buyPurchase(id) {
  const purchase = getPurchase(id);

  if (!purchase || money < purchase.price) {
    return;
  }

  money -= purchase.price;
  purchase.bought += 1;

  const collectible = document.getElementById(purchase.itemId);
  if (collectible) {
    collectible.classList.add('visible');
  }

  showMessage(purchase.text);
  checkAchievements();
  updateStats();
  saveGame();
}

function checkAchievements() {
  let unlockedSomething = false;

  achievements.forEach(achievement => {
    if (!achievement.unlocked && achievement.check()) {
      achievement.unlocked = true;
      unlockedSomething = true;
      showMessage(`Достижение: ${achievement.name}!`);
    }
  });

  if (unlockedSomething) {
    renderAchievements();
  }
}

function showFloatingText(text, x, y) {
  const floatText = document.createElement('span');
  floatText.className = 'float-text';
  floatText.textContent = text;
  floatText.style.left = x + 'px';
  floatText.style.top = y + 'px';
  floatingTexts.appendChild(floatText);

  setTimeout(() => {
    floatText.remove();
  }, 850);
}

function showMessage(text) {
  messageText.textContent = text;
}

function showRandomEvent() {
  if (!eventModal.classList.contains('hidden')) {
    return;
  }

  activeEvent = randomEvents[Math.floor(Math.random() * randomEvents.length)];
  eventTitle.textContent = activeEvent.title;

  const result = activeEvent.amount >= 0
    ? `Согласие добавит ${formatMoney(activeEvent.amount)}.`
    : `Согласие спишет ${formatMoney(Math.abs(activeEvent.amount))}.`;

  eventDescription.textContent = `${activeEvent.description} ${result}`;
  eventModal.classList.remove('hidden');
}

function closeEvent() {
  activeEvent = null;
  eventModal.classList.add('hidden');
}

function saveGame() {
  const save = {
    money,
    totalEarned,
    upgrades: upgrades.map(upgrade => ({
      id: upgrade.id,
      price: upgrade.price,
      owned: upgrade.owned
    })),
    purchases: purchases.map(purchase => ({
      id: purchase.id,
      bought: purchase.bought
    })),
    achievements: achievements.map(achievement => ({
      id: achievement.id,
      unlocked: achievement.unlocked
    }))
  };

  localStorage.setItem(SAVE_KEY, JSON.stringify(save));
}

function loadGame() {
  const savedText = localStorage.getItem(SAVE_KEY);

  if (!savedText) {
    return;
  }

  try {
    const save = JSON.parse(savedText);
    money = save.money || 0;
    totalEarned = save.totalEarned || 0;

    if (Array.isArray(save.upgrades)) {
      save.upgrades.forEach(savedUpgrade => {
        const upgrade = getUpgrade(savedUpgrade.id);
        if (upgrade) {
          upgrade.price = savedUpgrade.price || upgrade.basePrice;
          upgrade.owned = savedUpgrade.owned || 0;
        }
      });
    }

    if (Array.isArray(save.purchases)) {
      save.purchases.forEach(savedPurchase => {
        const purchase = getPurchase(savedPurchase.id);
        if (purchase) {
          purchase.bought = savedPurchase.bought || 0;
        }
      });
    }

    if (Array.isArray(save.achievements)) {
      save.achievements.forEach(savedAchievement => {
        const achievement = achievements.find(item => item.id === savedAchievement.id);
        if (achievement) {
          achievement.unlocked = Boolean(savedAchievement.unlocked);
        }
      });
    }
  } catch (error) {
    console.warn('Не удалось загрузить сохранение:', error);
  }
}

function restoreCollectibles() {
  purchases.forEach(purchase => {
    if (purchase.bought > 0) {
      const collectible = document.getElementById(purchase.itemId);
      if (collectible) {
        collectible.classList.add('visible');
      }
    }
  });
}

function resetGame() {
  const confirmed = confirm('Сбросить весь прогресс Сладёныша?');

  if (!confirmed) {
    return;
  }

  money = 0;
  totalEarned = 0;

  upgrades.forEach(upgrade => {
    upgrade.price = upgrade.basePrice;
    upgrade.owned = 0;
  });

  purchases.forEach(purchase => {
    purchase.bought = 0;
    const collectible = document.getElementById(purchase.itemId);
    if (collectible) {
      collectible.classList.remove('visible');
    }
  });

  achievements.forEach(achievement => {
    achievement.unlocked = false;
  });

  localStorage.removeItem(SAVE_KEY);
  showMessage('Прогресс сброшен. Сладёныш снова на старте.');
  renderAchievements();
  updateStats();
}

moneyButton.addEventListener('click', event => {
  addMoney(clickPower);
  showFloatingText('+' + formatMoney(clickPower), event.offsetX + moneyButton.offsetLeft, event.offsetY + moneyButton.offsetTop);
});

acceptEventButton.addEventListener('click', () => {
  if (!activeEvent) {
    closeEvent();
    return;
  }

  addMoney(activeEvent.amount);
  showMessage(activeEvent.acceptText);
  closeEvent();
});

declineEventButton.addEventListener('click', () => {
  showMessage('Сладёныш мудро сказал: не сегодня.');
  closeEvent();
});

resetButton.addEventListener('click', resetGame);

loadGame();
restoreCollectibles();
renderAchievements();
updateStats();

setInterval(() => {
  if (incomePerSecond > 0) {
    addMoney(incomePerSecond);
  }
}, 1000);

setInterval(showRandomEvent, 45000);
