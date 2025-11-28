import { Audio } from 'expo-av';
import { useEffect, useState } from 'react';
import {
   Alert,
   Image,
   Linking,
   Platform,
   ScrollView,
   Text,
   TouchableOpacity,
   View,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { styles } from '../styles/theme';
import { exportUtils } from '../utils/exportUtils';

export default function DetailScreen({ route, navigation }) {
  const { observation } = route.params;
  const [sound, setSound] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Formatear duración
  const formatDuration = (seconds) => {
    if (!seconds) return 'No especificada';
    if (seconds < 60) return `${seconds} segundos`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    if (remainingSeconds === 0) return `${minutes} minuto${minutes > 1 ? 's' : ''}`;
    return `${minutes}m ${remainingSeconds}s`;
  };

  // Formatear fecha
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-DO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Reproducir audio
  const playSound = async () => {
    if (!observation.audio_path) return;

    try {
      if (sound) {
        await sound.unloadAsync();
      }

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: observation.audio_path },
        { shouldPlay: true }
      );

      setSound(newSound);
      setIsPlaying(true);

      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          setIsPlaying(false);
        }
      });

    } catch (error) {
      console.error('Error reproduciendo audio:', error);
      Alert.alert('Error', 'No se pudo reproducir el audio');
    }
  };

  const stopSound = async () => {
    if (sound) {
      await sound.stopAsync();
      await sound.unloadAsync();
      setSound(null);
      setIsPlaying(false);
    }
  };

  // Abrir en maps
  const openInMaps = () => {
    if (!observation.lat || !observation.lng) {
      Alert.alert('Información', 'No hay coordenadas GPS para esta observación');
      return;
    }

    const url = Platform.select({
      ios: `maps:0,0?q=${observation.lat},${observation.lng}`,
      android: `geo:0,0?q=${observation.lat},${observation.lng}`,
    });

    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'No se pudo abrir la aplicación de mapas');
    });
  };

  // Exportar observación individual
  const handleExport = async () => {
    try {
      setExporting(true);
      const fileInfo = await exportUtils.exportObservationAsImage(observation);
      await exportUtils.shareFile(fileInfo);
      Alert.alert('Éxito', 'Observación exportada correctamente');
    } catch (error) {
      console.error('Error exportando observación:', error);
      Alert.alert('Error', 'No se pudo exportar la observación');
    } finally {
      setExporting(false);
    }
  };

  // Limpiar audio al desmontar
  useEffect(() => {
    return sound
      ? () => {
          sound.unloadAsync();
        }
      : undefined;
  }, [sound]);

  return (
    <ScrollView style={styles.scrollContainer}>
      {/* Header con título y botón de exportar */}
      <View style={[styles.card, { marginBottom: 16 }]}>
        <View style={[styles.row, styles.spaceBetween, { marginBottom: 8 }]}>
          <Text style={styles.title}>{observation.titulo}</Text>
          <TouchableOpacity onPress={handleExport} disabled={exporting}>
            <Text style={styles.text}>
              {exporting ? '📤' : '📤'}
            </Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.textSecondary}>
          {formatDate(observation.fecha_hora)}
        </Text>
      </View>

      {/* Información básica */}
      <View style={[styles.card, { marginBottom: 16 }]}>
        <Text style={styles.subtitle}>Información General</Text>
        
        <View style={{ marginBottom: 12 }}>
          <Text style={[styles.text, { fontWeight: 'bold' }]}>Categoría:</Text>
          <Text style={styles.text}>{observation.categoria}</Text>
        </View>

        <View style={{ marginBottom: 12 }}>
          <Text style={[styles.text, { fontWeight: 'bold' }]}>Condiciones del Cielo:</Text>
          <Text style={styles.text}>{observation.condiciones_cielo}</Text>
        </View>

        <View style={{ marginBottom: 12 }}>
          <Text style={[styles.text, { fontWeight: 'bold' }]}>Duración:</Text>
          <Text style={styles.text}>{formatDuration(observation.duracion_seg)}</Text>
        </View>
      </View>

      {/* Ubicación con Mapa */}
      <View style={[styles.card, { marginBottom: 16 }]}>
        <Text style={styles.subtitle}>Ubicación</Text>
        
        {observation.ubicacion_texto ? (
          <View style={{ marginBottom: 12 }}>
            <Text style={[styles.text, { fontWeight: 'bold' }]}>Lugar:</Text>
            <Text style={styles.text}>{observation.ubicacion_texto}</Text>
          </View>
        ) : null}

        {observation.lat && observation.lng ? (
          <>
            <View style={{ marginBottom: 12 }}>
              <Text style={[styles.text, { fontWeight: 'bold' }]}>Coordenadas GPS:</Text>
              <Text style={styles.text}>
                {observation.lat.toFixed(6)}, {observation.lng.toFixed(6)}
              </Text>
            </View>
            
            {/* Mapa en miniatura */}
            <View style={{ height: 200, borderRadius: 8, overflow: 'hidden', marginBottom: 12 }}>
              <MapView
                style={{ flex: 1 }}
                provider={PROVIDER_GOOGLE}
                initialRegion={{
                  latitude: observation.lat,
                  longitude: observation.lng,
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                }}
                scrollEnabled={false}
                zoomEnabled={false}
                rotateEnabled={false}
                pitchEnabled={false}
              >
                <Marker
                  coordinate={{
                    latitude: observation.lat,
                    longitude: observation.lng,
                  }}
                  title={observation.titulo}
                  description={observation.categoria}
                />
              </MapView>
            </View>
            
            <TouchableOpacity style={styles.button} onPress={openInMaps}>
              <Text style={styles.buttonText}>Abrir en App de Mapas</Text>
            </TouchableOpacity>
          </>
        ) : (
          <Text style={styles.textSecondary}>No se capturó ubicación GPS</Text>
        )}
      </View>

      {/* Descripción */}
      {observation.descripcion ? (
        <View style={[styles.card, { marginBottom: 16 }]}>
          <Text style={styles.subtitle}>Descripción Detallada</Text>
          <Text style={styles.text}>{observation.descripcion}</Text>
        </View>
      ) : (
        <View style={[styles.card, { marginBottom: 16 }]}>
          <Text style={styles.subtitle}>Descripción Detallada</Text>
          <Text style={styles.textSecondary}>No se proporcionó descripción</Text>
        </View>
      )}

      {/* Foto */}
      {observation.foto_path ? (
        <View style={[styles.card, { marginBottom: 16 }]}>
          <Text style={styles.subtitle}>Foto</Text>
          <Image
            source={{ uri: observation.foto_path }}
            style={styles.image}
            resizeMode="cover"
          />
        </View>
      ) : (
        <View style={[styles.card, { marginBottom: 16 }]}>
          <Text style={styles.subtitle}>Foto</Text>
          <Text style={styles.textSecondary}>No se capturó foto</Text>
        </View>
      )}

      {/* Audio */}
      {observation.audio_path ? (
        <View style={[styles.card, { marginBottom: 16 }]}>
          <Text style={styles.subtitle}>Nota de Voz</Text>
          <View style={[styles.row, { justifyContent: 'center' }]}>
            {!isPlaying ? (
              <TouchableOpacity 
                style={[styles.button, { flex: 1, marginRight: 8 }]} 
                onPress={playSound}
              >
                <Text style={styles.buttonText}>▶ Reproducir</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity 
                style={[styles.button, styles.buttonDanger, { flex: 1, marginRight: 8 }]} 
                onPress={stopSound}
              >
                <Text style={styles.buttonText}>⏹ Detener</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      ) : (
        <View style={[styles.card, { marginBottom: 16 }]}>
          <Text style={styles.subtitle}>Nota de Voz</Text>
          <Text style={styles.textSecondary}>No se grabó audio</Text>
        </View>
      )}

      {/* Información adicional */}
      <View style={styles.card}>
        <Text style={styles.subtitle}>Información Adicional</Text>
        <Text style={styles.textSecondary}>
          Registrado el: {formatDate(observation.creado_en)}
        </Text>
        <Text style={styles.textSecondary}>
          ID: {observation.id}
        </Text>
      </View>

      {/* Botón de exportar */}
      <TouchableOpacity
        style={[styles.button, styles.buttonSuccess, { marginBottom: 16 }]}
        onPress={handleExport}
        disabled={exporting}
      >
        <Text style={styles.buttonText}>
          {exporting ? 'Exportando...' : '📤 Exportar Esta Observación'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}