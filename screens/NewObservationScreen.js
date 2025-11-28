import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import {
   Alert,
   Image,
   ScrollView,
   Text,
   TextInput,
   TouchableOpacity,
   View
} from 'react-native';
import { addObservation } from '../database/db';
import { styles } from '../styles/theme';
import { audioRecorder } from '../utils/audioRecorder';

const CATEGORIAS = [
  'Fenómeno atmosférico',
  'Astronomía',
  'Aves',
  'Aeronave/Objeto artificial',
  'Otro'
];

const CONDICIONES_CIELO = [
  'despejado',
  'nublado',
  'bruma',
  'lluvia ligera'
];

export default function NewObservationScreen({ navigation, route }) {
  const [form, setForm] = useState({
    titulo: '',
    categoria: CATEGORIAS[0],
    condiciones_cielo: CONDICIONES_CIELO[0],
    descripcion: '',
    duracion_seg: '',
    ubicacion_texto: '',
    lat: null,
    lng: null,
    audio_path: null,
    foto_path: null,
  });
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordTime, setRecordTime] = useState(0);
  const [image, setImage] = useState(null);

  // Temporizador de grabación
  useEffect(() => {
    let interval;
    if (recording) {
      interval = setInterval(() => {
        setRecordTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [recording]);

  // Limpiar grabación al desmontar
  useEffect(() => {
    return () => {
      if (recording) {
        stopRecording();
      }
    };
  }, []);

  // Si se pasa una foto desde la cámara, actualizar el formulario
  useEffect(() => {
    if (route.params?.photo) {
      setImage(route.params.photo);
      setForm(prev => ({ ...prev, foto_path: route.params.photo }));
    }
  }, [route.params?.photo]);

  const startRecording = async () => {
    try {
      await audioRecorder.startRecording();
      setRecording(true);
      setRecordTime(0);
    } catch (error) {
      console.error('Error iniciando grabación:', error);
      Alert.alert('Error', 'No se pudo iniciar la grabación');
    }
  };

  const stopRecording = async () => {
    try {
      const audioUri = await audioRecorder.stopRecording();
      setRecording(false);
      setForm(prev => ({ ...prev, audio_path: audioUri }));
      Alert.alert('Éxito', 'Audio grabado correctamente');
    } catch (error) {
      console.error('Error deteniendo grabación:', error);
      Alert.alert('Error', 'No se pudo detener la grabación');
    }
  };

  const removeAudio = () => {
    setForm(prev => ({ ...prev, audio_path: null }));
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getLocation = async () => {
    try {
      setLoading(true);
      
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permiso denegado',
          'Se necesita permiso de ubicación para obtener la localización automática.'
        );
        return;
      }

      let location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setForm(prev => ({
        ...prev,
        lat: location.coords.latitude,
        lng: location.coords.longitude,
      }));

      // Opcional: Obtener dirección inversa
      try {
        let [address] = await Location.reverseGeocodeAsync({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
        
        if (address) {
          const ubicacion = `${address.city || ''} ${address.region || ''} ${address.country || ''}`.trim();
          setForm(prev => ({ ...prev, ubicacion_texto: ubicacion }));
        }
      } catch (error) {
        console.log('Error obteniendo dirección:', error);
      }

      Alert.alert('Ubicación obtenida', 'GPS capturado exitosamente');
      
    } catch (error) {
      console.error('Error obteniendo ubicación:', error);
      Alert.alert('Error', 'No se pudo obtener la ubicación GPS');
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permiso requerido',
          'Se necesita acceso a la galería para seleccionar una foto.'
        );
        return;
      }

      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setImage(result.assets[0].uri);
        setForm(prev => ({ ...prev, foto_path: result.assets[0].uri }));
      }
    } catch (error) {
      console.error('Error seleccionando imagen:', error);
      Alert.alert('Error', 'No se pudo seleccionar la imagen');
    }
  };

  const handleSave = async () => {
    if (!form.titulo.trim()) {
      Alert.alert('Error', 'El título es obligatorio');
      return;
    }

    if (!form.ubicacion_texto.trim() && !form.lat) {
      Alert.alert('Advertencia', 'No se ha especificado ninguna ubicación');
    }

    try {
      setLoading(true);
      
      const observation = {
        ...form,
        fecha_hora: new Date().toISOString(),
        duracion_seg: form.duracion_seg ? parseInt(form.duracion_seg) : null,
      };

      await addObservation(observation);
      
      Alert.alert(
        'Éxito',
        'Observación guardada correctamente',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
      
    } catch (error) {
      console.error('Error guardando observación:', error);
      Alert.alert('Error', 'No se pudo guardar la observación');
    } finally {
      setLoading(false);
    }
  };

  const renderPicker = (options, selectedValue, onValueChange, label) => (
    <View style={{ marginBottom: 16 }}>
      <Text style={[styles.text, { marginBottom: 8 }]}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.row}>
          {options.map((option) => (
            <TouchableOpacity
              key={option}
              style={[
                {
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 20,
                  marginRight: 8,
                  borderWidth: 1,
                },
                selectedValue === option
                  ? { backgroundColor: styles.accent.backgroundColor, borderColor: styles.accent.backgroundColor }
                  : { backgroundColor: 'transparent', borderColor: styles.textSecondary.color }
              ]}
              onPress={() => onValueChange(option)}
            >
              <Text
                style={[
                  { fontSize: 14 },
                  selectedValue === option
                    ? { color: styles.text.color, fontWeight: 'bold' }
                    : { color: styles.textSecondary.color }
                ]}
              >
                {option}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );

  return (
    <ScrollView style={styles.scrollContainer}>
      <Text style={styles.title}>Nueva Observación</Text>

      {/* Título */}
      <Text style={styles.text}>Título *</Text>
      <TextInput
        style={styles.input}
        value={form.titulo}
        onChangeText={(text) => setForm({ ...form, titulo: text })}
        placeholder="Ej: Halo solar, Nube lenticular, Lluvia de meteoros..."
        placeholderTextColor={styles.textSecondary.color}
      />

      {/* Categoría */}
      {renderPicker(
        CATEGORIAS,
        form.categoria,
        (value) => setForm({ ...form, categoria: value }),
        'Categoría'
      )}

      {/* Condiciones del cielo */}
      {renderPicker(
        CONDICIONES_CIELO,
        form.condiciones_cielo,
        (value) => setForm({ ...form, condiciones_cielo: value }),
        'Condiciones del Cielo'
      )}

      {/* Duración */}
      <Text style={styles.text}>Duración (segundos)</Text>
      <TextInput
        style={styles.input}
        value={form.duracion_seg}
        onChangeText={(text) => setForm({ ...form, duracion_seg: text })}
        placeholder="Ej: 300 (para 5 minutos)"
        placeholderTextColor={styles.textSecondary.color}
        keyboardType="numeric"
      />

      {/* Ubicación */}
      <Text style={styles.text}>Ubicación</Text>
      
      <TouchableOpacity
        style={[styles.button, { marginBottom: 12 }]}
        onPress={getLocation}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Obteniendo...' : 'Obtener Ubicación GPS'}
        </Text>
      </TouchableOpacity>

      <TextInput
        style={styles.input}
        value={form.ubicacion_texto}
        onChangeText={(text) => setForm({ ...form, ubicacion_texto: text })}
        placeholder="O ingresa ubicación manual (sector, municipio, provincia)"
        placeholderTextColor={styles.textSecondary.color}
      />

      {form.lat && (
        <Text style={styles.textSecondary}>
          GPS: {form.lat.toFixed(4)}, {form.lng.toFixed(4)}
        </Text>
      )}

      {/* Foto */}
      <Text style={styles.text}>Foto</Text>
      <View style={[styles.row, { marginBottom: 12 }]}>
        <TouchableOpacity
          style={[styles.button, { flex: 1, marginRight: 8 }]}
          onPress={() => navigation.navigate('Camara', {
            onPhotoTaken: (photoUri) => {
              setImage(photoUri);
              setForm(prev => ({ ...prev, foto_path: photoUri }));
            }
          })}
          disabled={loading}
        >
          <Text style={styles.buttonText}>📷 Tomar Foto</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.button, { flex: 1, marginLeft: 8 }]}
          onPress={pickImage}
          disabled={loading}
        >
          <Text style={styles.buttonText}>🖼 Galería</Text>
        </TouchableOpacity>
      </View>

      {image && (
        <View style={[styles.card, { marginBottom: 12 }]}>
          <Image source={{ uri: image }} style={styles.image} />
          <TouchableOpacity
            style={[styles.button, styles.buttonDanger, { marginTop: 8 }]}
            onPress={() => {
              setImage(null);
              setForm(prev => ({ ...prev, foto_path: null }));
            }}
          >
            <Text style={styles.buttonText}>🗑 Eliminar Foto</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Grabación de Audio */}
      <View style={{ marginBottom: 16 }}>
        <Text style={styles.text}>Nota de Voz</Text>
        
        {!form.audio_path ? (
          <View style={[styles.row, { marginBottom: 12 }]}>
            {!recording ? (
              <TouchableOpacity
                style={[styles.button, { flex: 1 }]}
                onPress={startRecording}
                disabled={loading}
              >
                <Text style={styles.buttonText}>🎤 Iniciar Grabación</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.button, styles.buttonDanger, { flex: 1 }]}
                onPress={stopRecording}
              >
                <Text style={styles.buttonText}>
                  ⏹ Detener Grabación ({formatTime(recordTime)})
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View style={[styles.card, { marginBottom: 12 }]}>
            <Text style={[styles.text, { color: styles.success.color }]}>
              ✓ Audio grabado correctamente
            </Text>
            <TouchableOpacity
              style={[styles.button, { marginTop: 8 }]}
              onPress={() => {
                // Reproducir audio de preview
                audioRecorder.playSound(form.audio_path).catch(console.error);
              }}
            >
              <Text style={styles.buttonText}>▶ Reproducir</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.buttonDanger, { marginTop: 8 }]}
              onPress={removeAudio}
            >
              <Text style={styles.buttonText}>🗑 Eliminar Audio</Text>
            </TouchableOpacity>
          </View>
        )}
        
        {recording && (
          <View style={[styles.row, styles.center, { padding: 8 }]}>
            <View style={{
              width: 12,
              height: 12,
              borderRadius: 6,
              backgroundColor: styles.danger.backgroundColor,
              marginRight: 8,
            }} />
            <Text style={[styles.text, { color: styles.danger.color }]}>
              Grabando... {formatTime(recordTime)}
            </Text>
          </View>
        )}
      </View>

      {/* Descripción */}
      <Text style={styles.text}>Descripción Detallada</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={form.descripcion}
        onChangeText={(text) => setForm({ ...form, descripcion: text })}
        placeholder="Describe lo que observaste, dirección en el cielo, altura estimada, características..."
        placeholderTextColor={styles.textSecondary.color}
        multiline
        numberOfLines={4}
        textAlignVertical="top"
      />

      {/* Botones */}
      <TouchableOpacity
        style={[styles.button, styles.buttonSuccess, { marginTop: 20 }]}
        onPress={handleSave}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Guardando...' : 'Guardar Observación'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: 'transparent', borderWidth: 1, borderColor: styles.textSecondary.color }]}
        onPress={() => navigation.goBack()}
        disabled={loading}
      >
        <Text style={[styles.buttonText, { color: styles.text.color }]}>
          Cancelar
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}