'use strict';

/* ============================================================
   WWE UNIVERSE — auth.js
   Shared Authentication Utility
   Used by: login.html, index.html, superstar.html, compare.html
   ============================================================ */

var Auth = {

  /* ── Core helpers ─────────────────────────────────────────── */

  getUsers: function () {
    return JSON.parse(localStorage.getItem('wwe_users') || '[]');
  },

  saveUsers: function (users) {
    localStorage.setItem('wwe_users', JSON.stringify(users));
  },

  getCurrentUser: function () {
    return JSON.parse(localStorage.getItem('wwe_current_user') || 'null');
  },

  saveCurrentUser: function (user) {
    localStorage.setItem('wwe_current_user', JSON.stringify(user));
  },

  isLoggedIn: function () {
    return this.getCurrentUser() !== null;
  },

  /* ── Register ─────────────────────────────────────────────── */

  register: function (username, email, password) {
    username = username.trim();
    email    = email.trim().toLowerCase();
    password = password.trim();

    if (!username || !email || !password)
      return { ok: false, msg: 'All fields are required.' };

    if (username.length < 3)
      return { ok: false, msg: 'Username must be at least 3 characters.' };

    if (!email.includes('@') || !email.includes('.'))
      return { ok: false, msg: 'Enter a valid email address.' };

    if (password.length < 6)
      return { ok: false, msg: 'Password must be at least 6 characters.' };

    var users = this.getUsers();

    var taken = users.find(function (u) {
      return u.username.toLowerCase() === username.toLowerCase() || u.email === email;
    });
    if (taken) return { ok: false, msg: 'Username or email already registered.' };

    var newUser = {
      id:        Date.now(),
      username:  username,
      email:     email,
      password:  password,
      joinedAt:  new Date().toISOString(),
      favorites: []
    };

    users.push(newUser);
    this.saveUsers(users);

    return { ok: true, user: newUser };
  },

  /* ── Login ────────────────────────────────────────────────── */

  login: function (usernameOrEmail, password) {
    usernameOrEmail = usernameOrEmail.trim().toLowerCase();
    password        = password.trim();

    if (!usernameOrEmail || !password)
      return { ok: false, msg: 'Please enter your username/email and password.' };

    var users = this.getUsers();

    var user = users.find(function (u) {
      return (u.username.toLowerCase() === usernameOrEmail ||
              u.email === usernameOrEmail) &&
             u.password === password;
    });

    if (!user) return { ok: false, msg: 'Incorrect username/email or password.' };

    this.saveCurrentUser(user);
    return { ok: true, user: user };
  },

  /* ── Logout ───────────────────────────────────────────────── */

  logout: function () {
    localStorage.removeItem('wwe_current_user');
    window.location.href = 'login.html';
  },

  /* ── Redirect guards ──────────────────────────────────────── */

  requireLogin: function () {
    if (!this.isLoggedIn()) {
      window.location.href = 'login.html';
    }
  },

  requireGuest: function () {
    if (this.isLoggedIn()) {
      window.location.href = 'WWE.html';
    }
  },

  /* ── Favorites ────────────────────────────────────────────── */

  getFavorites: function () {
    var user = this.getCurrentUser();
    return user ? (user.favorites || []) : [];
  },

  toggleFavorite: function (superstarId) {
    var user = this.getCurrentUser();
    if (!user) return false;

    var favs = user.favorites || [];
    var idx  = favs.indexOf(superstarId);

    if (idx === -1) {
      favs.push(superstarId);
    } else {
      favs.splice(idx, 1);
    }

    user.favorites = favs;
    this.saveCurrentUser(user);

    var users = this.getUsers();
    var i = users.findIndex(function (u) { return u.id === user.id; });
    if (i > -1) { users[i].favorites = favs; this.saveUsers(users); }

    return idx === -1;
  },

  isFavorite: function (superstarId) {
    return this.getFavorites().indexOf(superstarId) > -1;
  }
};