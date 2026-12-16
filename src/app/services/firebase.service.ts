import { Injectable } from '@angular/core';
import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { firebaseEnv } from '../../environments/environment.generated';

@Injectable({ providedIn: 'root' })
export class FirebaseService {
  readonly app: FirebaseApp;
  readonly auth: Auth;
  readonly db: Firestore;
  readonly storage: FirebaseStorage;
  readonly googleProvider: GoogleAuthProvider;

  constructor() {
    const requiredKeys: (keyof typeof firebaseEnv)[] = [
      'apiKey',
      'authDomain',
      'projectId',
      'storageBucket',
      'messagingSenderId',
      'appId',
      'databaseId',
    ];

    const missing = requiredKeys.filter((k) => !firebaseEnv[k]);
    if (missing.length > 0) {
      throw new Error(
        `Configurazione Firebase mancante (${missing.join(', ')}). Controlla il file .env o i Secrets della build.`,
      );
    }

    this.app = initializeApp({
      apiKey: firebaseEnv.apiKey,
      authDomain: firebaseEnv.authDomain,
      projectId: firebaseEnv.projectId,
      storageBucket: firebaseEnv.storageBucket,
      messagingSenderId: firebaseEnv.messagingSenderId,
      appId: firebaseEnv.appId,
      measurementId: firebaseEnv.measurementId || undefined,
    });

    this.auth = getAuth(this.app);
    this.db = getFirestore(this.app, firebaseEnv.databaseId);
    this.storage = getStorage(this.app);
    this.googleProvider = new GoogleAuthProvider();
    this.googleProvider.setCustomParameters({ prompt: 'select_account' });
  }
}
