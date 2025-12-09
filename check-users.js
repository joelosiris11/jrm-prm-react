import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

// Configuración de Firebase (debe coincidir con tu firebase.js)
const firebaseConfig = {
  apiKey: "AIzaSyC60thB1wPb-wOMnFBttUduQnhKNE-3E70",
  authDomain: "jrmredux.firebaseapp.com",
  projectId: "jrmredux",
  storageBucket: "jrmredux.firebasestorage.app",
  messagingSenderId: "822549475486",
  appId: "1:822549475486:web:bac67de7c19167fba7cb8f"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkUsers() {
  console.log('\n=== VERIFICANDO USUARIOS EN FIRESTORE ===\n');

  try {
    // Verificar Admins
    console.log('📋 ADMINS:');
    const adminsSnapshot = await getDocs(collection(db, 'admins'));
    if (adminsSnapshot.empty) {
      console.log('   ❌ No hay admins registrados\n');
    } else {
      console.log(`   ✅ ${adminsSnapshot.size} admin(s) encontrado(s):`);
      adminsSnapshot.forEach(doc => {
        const data = doc.data();
        console.log(`      - ID: ${doc.id}`);
        console.log(`        Nombre: ${data.nombre || 'N/A'}`);
        console.log(`        Email: ${data.email || 'N/A'}`);
        console.log(`        Rol: ${data.rol || 'N/A'}`);
        console.log(`        Creado: ${data.createdAt?.toDate?.() || 'N/A'}\n`);
      });
    }

    // Verificar Dirigentes
    console.log('📋 DIRIGENTES:');
    const dirigentesSnapshot = await getDocs(collection(db, 'dirigentes'));
    if (dirigentesSnapshot.empty) {
      console.log('   ❌ No hay dirigentes registrados\n');
    } else {
      console.log(`   ✅ ${dirigentesSnapshot.size} dirigente(s) encontrado(s):`);
      dirigentesSnapshot.forEach(doc => {
        const data = doc.data();
        console.log(`      - ID: ${doc.id}`);
        console.log(`        Nombre: ${data.nombre || 'N/A'}`);
        console.log(`        Cédula: ${data.cedula || 'N/A'}`);
        console.log(`        Email: ${data.email || 'N/A'}`);
        console.log(`        Provincia: ${data.provincia || 'N/A'}`);
        console.log(`        Municipio: ${data.municipio || 'N/A'}`);
        console.log(`        Verificado: ${data.verificado ? 'Sí' : 'No'}`);
        console.log(`        Creado: ${data.createdAt?.toDate?.() || 'N/A'}\n`);
      });
    }

    // Verificar Simpatizantes
    console.log('📋 SIMPATIZANTES:');
    const simpatizantesSnapshot = await getDocs(collection(db, 'simpatizantes'));
    if (simpatizantesSnapshot.empty) {
      console.log('   ❌ No hay simpatizantes registrados\n');
    } else {
      console.log(`   ✅ ${simpatizantesSnapshot.size} simpatizante(s) encontrado(s):`);
      simpatizantesSnapshot.forEach(doc => {
        const data = doc.data();
        console.log(`      - ID: ${doc.id}`);
        console.log(`        Nombre: ${data.nombre || 'N/A'}`);
        console.log(`        Cédula: ${data.cedula || 'N/A'}`);
        console.log(`        Provincia: ${data.provincia || 'N/A'}`);
        console.log(`        Municipio: ${data.municipio || 'N/A'}`);
        console.log(`        Estado: ${data.estado || 'N/A'}`);
        console.log(`        Dirigente: ${data.dirigenteId || 'Sin asignar'}`);
        console.log(`        Creado: ${data.createdAt?.toDate?.() || 'N/A'}\n`);
      });
    }

    console.log('=== VERIFICACIÓN COMPLETA ===\n');
    
  } catch (error) {
    console.error('❌ Error al verificar usuarios:', error);
    console.error('Detalles:', error.message);
  }
  
  process.exit(0);
}

checkUsers();
