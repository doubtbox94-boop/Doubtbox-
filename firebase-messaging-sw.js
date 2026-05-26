importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyB-bWQssVbu5u7QPDo_x6GQf2zOR5jXnJw",
  authDomain: "sarvottam-biology-42d57.firebaseapp.com",
  projectId: "sarvottam-biology-42d57",
  storageBucket: "sarvottam-biology-42d57.firebasestorage.app",
  messagingSenderId: "411892943005",
  appId: "1:411892943005:web:99574ac4dc7eabb2752c74"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage(function(payload) {
  const title = payload.notification?.title || 'Sarvottam Biology';
  const options = {
    body: payload.notification?.body || 'Answer aa gaya!',
    icon: 'https://i.ibb.co/PGyz2pcw/file-00000000681c720780b961d468bd980f.png'
  };
  return self.registration.showNotification(title, options);
});
