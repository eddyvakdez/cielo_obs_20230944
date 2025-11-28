import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabase('cielo_observations.db');

// Inicializar la base de datos
export const initDatabase = () => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      // Tabla de observaciones
      tx.executeSql(
        `CREATE TABLE IF NOT EXISTS observaciones (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          titulo TEXT NOT NULL,
          fecha_hora TEXT,
          lat REAL,
          lng REAL,
          ubicacion_texto TEXT,
          duracion_seg INTEGER,
          categoria TEXT,
          condiciones_cielo TEXT,
          descripcion TEXT,
          foto_path TEXT,
          audio_path TEXT,
          creado_en TEXT
        );`,
        [],
        () => console.log('Tabla observaciones creada'),
        (_, error) => {
          console.log('Error creando tabla observaciones:', error);
          reject(error);
        }
      );

      // Tabla de perfil (solo un registro)
      tx.executeSql(
        `CREATE TABLE IF NOT EXISTS perfil (
          id INTEGER PRIMARY KEY DEFAULT 1,
          nombre TEXT,
          apellido TEXT,
          matricula TEXT,
          foto_path TEXT,
          frase TEXT
        );`,
        [],
        () => {
          console.log('Tabla perfil creada');
          // Insertar perfil por defecto si no existe
          tx.executeSql(
            'INSERT OR IGNORE INTO perfil (id, nombre, apellido, matricula, frase) VALUES (1, ?, ?, ?, ?)',
            ['Tu Nombre', 'Tu Apellido', '20241234', 'La curiosidad es el motor de la ciencia'],
            () => resolve(),
            (_, error) => reject(error)
          );
        },
        (_, error) => {
          console.log('Error creando tabla perfil:', error);
          reject(error);
        }
      );
    });
  });
};

// Operaciones para observaciones
export const addObservation = (observation) => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        `INSERT INTO observaciones (
          titulo, fecha_hora, lat, lng, ubicacion_texto, duracion_seg,
          categoria, condiciones_cielo, descripcion, foto_path, audio_path, creado_en
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          observation.titulo,
          observation.fecha_hora,
          observation.lat,
          observation.lng,
          observation.ubicacion_texto,
          observation.duracion_seg,
          observation.categoria,
          observation.condiciones_cielo,
          observation.descripcion,
          observation.foto_path,
          observation.audio_path,
          new Date().toISOString()
        ],
        (_, result) => resolve(result),
        (_, error) => reject(error)
      );
    });
  });
};

export const getAllObservations = () => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        'SELECT * FROM observaciones ORDER BY fecha_hora DESC',
        [],
        (_, { rows: { _array } }) => resolve(_array),
        (_, error) => reject(error)
      );
    });
  });
};

export const deleteAllObservations = () => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        'DELETE FROM observaciones',
        [],
        (_, result) => resolve(result),
        (_, error) => reject(error)
      );
    });
  });
};

// Operaciones para perfil
export const getProfile = () => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        'SELECT * FROM perfil WHERE id = 1',
        [],
        (_, { rows: { _array } }) => resolve(_array[0] || {}),
        (_, error) => reject(error)
      );
    });
  });
};

export const updateProfile = (profile) => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        'UPDATE perfil SET nombre = ?, apellido = ?, matricula = ?, foto_path = ?, frase = ? WHERE id = 1',
        [profile.nombre, profile.apellido, profile.matricula, profile.foto_path, profile.frase],
        (_, result) => resolve(result),
        (_, error) => reject(error)
      );
    });
  });
};

export { db };
