/* ------------------------------------------------------------------
   Настройки Firebase (проект vip-preorders).
   Эти значения не секретные: доступ к данным защищён правилами
   Firestore (firestore.rules) и входом по email + паролю.

   Если оставить поля пустыми, приложение работает в ЛОКАЛЬНОМ режиме
   (данные хранятся только в этом браузере). Подробности — в README.md.
------------------------------------------------------------------ */
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyCMF5W6InKjR2ysOrQzf_L6IGPt_uf6W8o",
  authDomain: "vip-preorders.firebaseapp.com",
  projectId: "vip-preorders",
  storageBucket: "vip-preorders.firebasestorage.app",
  messagingSenderId: "364546424131",
  appId: "1:364546424131:web:5a6647e3aac8fc3240c3f6"
};

/* Приложение кухни (общая база Realtime Database): оттуда берётся адрес Worker, который мгновенно получает новые заказы. */
window.KITCHEN_DB = "https://viprestobarfakaz-default-rtdb.firebaseio.com";
