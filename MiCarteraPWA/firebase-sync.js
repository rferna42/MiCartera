(() => {
  const firebaseConfig = {
    apiKey: "AIzaSyAXFyI5mcZEcn_VvpXqFKBwKmiBPGLbu6Q",
    authDomain: "micartera-7f946.firebaseapp.com",
    projectId: "micartera-7f946",
    storageBucket: "micartera-7f946.firebasestorage.app",
    messagingSenderId: "426305804558",
    appId: "1:426305804558:web:fd902e1388716b3206df5f",
    measurementId: "G-3YDW4DC7L3"
  };

  let auth = null;
  let db = null;
  let ready = false;
  let unsubscribeSnapshot = null;

  try {
    if (window.firebase && firebase.initializeApp) {
      if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
      }
      auth = firebase.auth();
      db = firebase.firestore();
      ready = true;
      db.enablePersistence({ synchronizeTabs: true }).catch(() => {
        // Ignore persistence errors (e.g., private browsing or multiple tabs).
      });
    }
  } catch (err) {
    console.warn("Firebase init error:", err);
  }

  function stateDocRef(uid) {
    return db.collection("users").doc(uid).collection("appData").doc("state");
  }

  window.MiCarteraCloud = {
    isReady: () => ready,
    getUser: () => (auth ? auth.currentUser : null),
    onAuthChange: (cb) => {
      if (!auth) return () => {};
      return auth.onAuthStateChanged(cb);
    },
    signIn: (email, password) => auth.signInWithEmailAndPassword(email, password),
    signUp: (email, password) => auth.createUserWithEmailAndPassword(email, password),
    resetPassword: (email) => auth.sendPasswordResetEmail(email),
    signOut: () => {
      if (unsubscribeSnapshot) {
        unsubscribeSnapshot();
        unsubscribeSnapshot = null;
      }
      return auth.signOut();
    },
    loadState: async (uid) => {
      if (!db || !uid) return null;
      const snap = await stateDocRef(uid).get();
      return snap.exists ? snap.data() : null;
    },
    saveState: async (uid, stateObj) => {
      if (!db || !uid) return;
      const payload = JSON.parse(JSON.stringify(stateObj));
      payload.updatedAt = new Date().toISOString();
      await stateDocRef(uid).set(payload, { merge: false });
    },
    subscribeState: (uid, onRemoteState) => {
      if (unsubscribeSnapshot) {
        unsubscribeSnapshot();
        unsubscribeSnapshot = null;
      }
      if (!db || !uid) return () => {};
      unsubscribeSnapshot = stateDocRef(uid).onSnapshot(
        (snap) => {
          if (!snap.exists) return;
          if (snap.metadata && snap.metadata.hasPendingWrites) return;
          onRemoteState(snap.data());
        },
        (err) => {
          console.warn("Firestore snapshot error:", err);
        }
      );
      return unsubscribeSnapshot;
    }
  };
})();
