/* users.js
   Mini "DB" en localStorage para perfiles de jugadores.
   API expuesta en window.Users:
     - getAll()
     - find(id)
     - create(name)
     - awardCoin(userId, amount)
     - addWin(userId)
     - addItem(userId, itemName)
     - save(userObj)
     - remove(userId)
   Guarda en localStorage bajo la clave "users_v1".
*/
(function (global) {
  const KEY = "users_v1";

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error("users.js load error", e);
      return [];
    }
  }

  function saveAll(arr) {
    try {
      localStorage.setItem(KEY, JSON.stringify(arr));
    } catch (e) {
      console.error("users.js save error", e);
    }
  }

  function getAll() {
    return load();
  }

  function find(id) {
    if (!id) return null;
    return load().find(u => u.id === id) || null;
  }

  function create(name) {
    if (!name || !name.trim()) return { error: "Nombre vacío" };
    name = name.trim();
    const users = load();
    if (users.some(u => u.name.toLowerCase() === name.toLowerCase()))
      return { error: "Nombre ya existe" };
    const u = {
      id: 'u' + Date.now() + '_' + Math.floor(Math.random() * 9999),
      name,
      coins: 0,
      wins: 0,
      inventory: [],
      createdAt: new Date().toISOString()
    };
    users.push(u);
    saveAll(users);
    return { user: u };
  }

  function save(user) {
    if (!user || !user.id) return false;
    const users = load();
    const idx = users.findIndex(u => u.id === user.id);
    if (idx >= 0) users[idx] = user;
    else users.push(user);
    saveAll(users);
    return true;
  }

  function remove(userId) {
    let users = load();
    users = users.filter(u => u.id !== userId);
    saveAll(users);
  }

  function awardCoin(userId, amount = 1) {
    const users = load();
    const idx = users.findIndex(u => u.id === userId);
    if (idx === -1) return false;
    users[idx].coins = (users[idx].coins || 0) + Number(amount || 0);
    saveAll(users);
    return true;
  }

  function addWin(userId) {
    const users = load();
    const idx = users.findIndex(u => u.id === userId);
    if (idx === -1) return false;
    users[idx].wins = (users[idx].wins || 0) + 1;
    saveAll(users);
    return true;
  }

  function addItem(userId, itemName) {
    const users = load();
    const idx = users.findIndex(u => u.id === userId);
    if (idx === -1) return false;
    users[idx].inventory = users[idx].inventory || [];
    users[idx].inventory.push(itemName);
    saveAll(users);
    return true;
  }

  // Expose API
  global.Users = {
    getAll,
    find,
    create,
    save,
    remove,
    awardCoin,
    addWin,
    addItem,
    _rawLoad: load // helper para depuración
  };
})(window);