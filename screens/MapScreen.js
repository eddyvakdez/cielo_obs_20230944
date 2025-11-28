import { useEffect, useState } from 'react';
import {
   Alert,
   Dimensions,
   ScrollView,
   Text,
   TouchableOpacity,
   View,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { getAllObservations } from '../database/db';
import { styles } from '../styles/theme';

const { width, height } = Dimensions.get('window');

// Coordenadas por defecto (República Dominicana)
const DEFAULT_REGION = {
  latitude: 18.7357,
  longitude: -70.1627,
  latitudeDelta: 3.0,
  longitudeDelta: 3.0,
};

// Colores para diferentes categorías
const CATEGORY_COLORS = {
  'Fenómeno atmosférico': '#FF6B6B', // Rojo
  'Astronomía': '#4ECDC4',          // Turquesa
  'Aves': '#45B7D1',               // Azul
  'Aeronave/Objeto artificial': '#96CEB4', // Verde
  'Otro': '#FFEAA7',               // Amarillo
};

export default function MapScreen({ navigation }) {
  const [observations, setObservations] = useState([]);
  const [observationsWithGPS, setObservationsWithGPS] = useState([]);
  const [selectedObservation, setSelectedObservation] = useState(null);
  const [region, setRegion] = useState(DEFAULT_REGION);

  const loadObservations = async () => {
    try {
      const data = await getAllObservations();
      setObservations(data);
      
      // Filtrar observaciones con GPS
      const withGPS = data.filter(obs => obs.lat && obs.lng);
      setObservationsWithGPS(withGPS);

      // Si hay observaciones con GPS, ajustar la región del mapa
      if (withGPS.length > 0) {
        const firstWithGPS = withGPS[0];
        setRegion({
          latitude: firstWithGPS.lat,
          longitude: firstWithGPS.lng,
          latitudeDelta: 1.0,
          longitudeDelta: 1.0,
        });
      }
    } catch (error) {
      console.error('Error cargando observaciones para mapa:', error);
      Alert.alert('Error', 'No se pudieron cargar las observaciones para el mapa');
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadObservations);
    return unsubscribe;
  }, [navigation]);

  const focusOnObservation = (observation) => {
    setRegion({
      latitude: observation.lat,
      longitude: observation.lng,
      latitudeDelta: 0.02,
      longitudeDelta: 0.02,
    });
    setSelectedObservation(observation);
  };

  const getMarkerColor = (categoria) => {
    return CATEGORY_COLORS[categoria] || CATEGORY_COLORS['Otro'];
  };

  const getMarkerEmoji = (categoria) => {
    const emojis = {
      'Fenómeno atmosférico': '🌤️',
      'Astronomía': '🌠',
      'Aves': '🦅',
      'Aeronave/Objeto artificial': '✈️',
      'Otro': '🔭'
    };
    return emojis[categoria] || '📍';
  };

  return (
    <View style={styles.container}>
      <View style={[styles.row, styles.spaceBetween, { marginBottom: 16 }]}>
        <Text style={styles.title}>Mapa de Observaciones</Text>
        <TouchableOpacity onPress={loadObservations}>
          <Text style={styles.text}>🔄</Text>
        </TouchableOpacity>
      </View>

      {observationsWithGPS.length === 0 ? (
        <View style={[styles.center, { flex: 1 }]}>
          <Text style={[styles.text, { textAlign: 'center', marginBottom: 20 }]}>
            No hay observaciones con ubicación GPS{'\n'}
            Agrega observaciones con GPS para verlas en el mapa
          </Text>
          <TouchableOpacity 
            style={styles.button}
            onPress={() => navigation.navigate('NuevaObservacion')}
          >
            <Text style={styles.buttonText}>Crear Primera Observación</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {/* Estadísticas */}
          <View style={[styles.card, { marginBottom: 16 }]}>
            <Text style={styles.text}>
              {observationsWithGPS.length} de {observations.length} observaciones tienen GPS
            </Text>
            {selectedObservation && (
              <Text style={styles.textSecondary}>
                Seleccionado: {selectedObservation.titulo}
              </Text>
            )}
          </View>

          {/* Mapa */}
          <View style={[styles.card, { padding: 0, overflow: 'hidden' }]}>
            <MapView
              style={{
                width: '100%',
                height: 400,
                borderRadius: 12,
              }}
              provider={PROVIDER_GOOGLE}
              region={region}
              onRegionChangeComplete={setRegion}
              showsUserLocation={true}
              showsMyLocationButton={true}
            >
              {observationsWithGPS.map(observation => (
                <Marker
                  key={observation.id}
                  coordinate={{
                    latitude: observation.lat,
                    longitude: observation.lng,
                  }}
                  title={observation.titulo}
                  description={observation.categoria}
                  pinColor={getMarkerColor(observation.categoria)}
                  onPress={() => focusOnObservation(observation)}
                >
                  <View style={{
                    backgroundColor: getMarkerColor(observation.categoria),
                    padding: 8,
                    borderRadius: 20,
                    borderWidth: 2,
                    borderColor: 'white',
                  }}>
                    <Text style={{
                      color: 'white',
                      fontWeight: 'bold',
                      fontSize: 16,
                    }}>
                      {getMarkerEmoji(observation.categoria)}
                    </Text>
                  </View>
                </Marker>
              ))}
            </MapView>
          </View>

          {/* Lista de observaciones con GPS */}
          <View style={{ marginTop: 16 }}>
            <Text style={styles.subtitle}>Observaciones con GPS</Text>
            <ScrollView style={{ maxHeight: 200 }}>
              {observationsWithGPS.map(observation => (
                <TouchableOpacity
                  key={observation.id}
                  style={[
                    styles.listItem,
                    selectedObservation?.id === observation.id && {
                      backgroundColor: styles.accent.backgroundColor,
                    }
                  ]}
                  onPress={() => focusOnObservation(observation)}
                >
                  <View style={[styles.row, { alignItems: 'center', flex: 1 }]}>
                    <Text style={{ fontSize: 18, marginRight: 8 }}>
                      {getMarkerEmoji(observation.categoria)}
                    </Text>
                    <View style={{ flex: 1 }}>
                      <Text style={[
                        styles.text,
                        selectedObservation?.id === observation.id && { fontWeight: 'bold' }
                      ]}>
                        {observation.titulo}
                      </Text>
                      <Text style={styles.textSecondary}>
                        {observation.categoria} • {observation.condiciones_cielo}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => navigation.navigate('Detalle', { observation })}
                  >
                    <Text style={styles.text}>👁️</Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Leyenda */}
          <View style={[styles.card, { marginTop: 16 }]}>
            <Text style={styles.subtitle}>Leyenda</Text>
            <View style={[styles.row, { flexWrap: 'wrap' }]}>
              {Object.entries(CATEGORY_COLORS).map(([categoria, color]) => (
                <View key={categoria} style={[styles.row, { marginRight: 16, marginBottom: 8, alignItems: 'center' }]}>
                  <View style={{
                    width: 12,
                    height: 12,
                    borderRadius: 6,
                    backgroundColor: color,
                    marginRight: 6,
                  }} />
                  <Text style={styles.textSecondary}>{categoria}</Text>
                </View>
              ))}
            </View>
          </View>
        </>
      )}
    </View>
  );
}