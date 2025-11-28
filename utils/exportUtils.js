import * as FileSystem from 'expo-file-system';
import { getAllObservations, getProfile } from '../database/db';

export const exportUtils = {
  // Exportar a JSON
  async exportToJSON() {
    try {
      const observations = await getAllObservations();
      const profile = await getProfile();
      
      const exportData = {
        metadata: {
          exportado_el: new Date().toISOString(),
          aplicacion: "Cielo Observations",
          version: "1.0",
          total_observaciones: observations.length,
        },
        perfil_observador: profile,
        observaciones: observations.map(obs => ({
          ...obs,
          // Remover paths locales para seguridad
          foto_path: obs.foto_path ? "[ARCHIVO_LOCAL]" : null,
          audio_path: obs.audio_path ? "[ARCHIVO_LOCAL]" : null,
        }))
      };

      const jsonString = JSON.stringify(exportData, null, 2);
      const fileName = `cielo_observations_${Date.now()}.json`;
      const fileUri = FileSystem.documentDirectory + fileName;

      await FileSystem.writeAsStringAsync(fileUri, jsonString, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      return { fileUri, fileName, data: jsonString };
    } catch (error) {
      console.error('Error exportando JSON:', error);
      throw error;
    }
  },

  // Exportar a CSV
  async exportToCSV() {
    try {
      const observations = await getAllObservations();
      
      const headers = [
        'ID',
        'Título',
        'Fecha y Hora',
        'Categoría',
        'Condiciones del Cielo',
        'Duración (seg)',
        'Ubicación Texto',
        'Latitud',
        'Longitud',
        'Descripción',
        'Creado En'
      ];

      let csvContent = headers.join(',') + '\n';

      observations.forEach(obs => {
        const row = [
          obs.id,
          `"${obs.titulo.replace(/"/g, '""')}"`,
          `"${obs.fecha_hora}"`,
          `"${obs.categoria}"`,
          `"${obs.condiciones_cielo}"`,
          obs.duracion_seg || '',
          `"${(obs.ubicacion_texto || '').replace(/"/g, '""')}"`,
          obs.lat || '',
          obs.lng || '',
          `"${(obs.descripcion || '').replace(/"/g, '""')}"`,
          `"${obs.creado_en}"`
        ];
        csvContent += row.join(',') + '\n';
      });

      const fileName = `cielo_observations_${Date.now()}.csv`;
      const fileUri = FileSystem.documentDirectory + fileName;

      await FileSystem.writeAsStringAsync(fileUri, csvContent, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      return { fileUri, fileName, data: csvContent };
    } catch (error) {
      console.error('Error exportando CSV:', error);
      throw error;
    }
  },

  // Exportar observación individual
  async exportObservationAsImage(observation) {
    try {
      const observationData = {
        titulo: observation.titulo,
        fecha: new Date(observation.fecha_hora).toLocaleDateString('es-DO'),
        categoria: observation.categoria,
        condiciones: observation.condiciones_cielo,
        ubicacion: observation.ubicacion_texto || 'Ubicación no especificada',
        descripcion: observation.descripcion || 'Sin descripción',
        exportado_el: new Date().toLocaleString('es-DO')
      };

      const jsonString = JSON.stringify(observationData, null, 2);
      const fileName = `observacion_${observation.id}_${Date.now()}.json`;
      const fileUri = FileSystem.documentDirectory + fileName;

      await FileSystem.writeAsStringAsync(fileUri, jsonString, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      return { fileUri, fileName, data: jsonString };
    } catch (error) {
      console.error('Error exportando observación:', error);
      throw error;
    }
  }
};