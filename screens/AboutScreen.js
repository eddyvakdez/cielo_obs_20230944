import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import {
   ActivityIndicator,
   Alert,
   Image,
   ScrollView,
   Text,
   TextInput,
   TouchableOpacity,
   View,
} from 'react-native';
import { getProfile, updateProfile } from '../database/db';
import { styles } from '../styles/theme';

export default function AboutScreen() {
  const [profile, setProfile] = useState({
    nombre: '',
    apellido: '',
    matricula: '',
    foto_path: '',
    frase: '',
  });
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const data = await getProfile();
      setProfile(data);
    } catch (error) {
      console.error('Error cargando perfil:', error);
      Alert.alert('Error', 'No se pudo cargar el perfil');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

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
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setProfile(prev => ({ 
          ...prev, 
          foto_path: result.assets[0].uri 
        }));
      }
    } catch (error) {
      console.error('Error seleccionando imagen:', error);
      Alert.alert('Error', 'No se pudo seleccionar la imagen');
    }
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permiso requerido',
          'Se necesita acceso a la cámara para tomar una foto.'
        );
        return;
      }

      let result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setProfile(prev => ({ 
          ...prev, 
          foto_path: result.assets[0].uri 
        }));
      }
    } catch (error) {
      console.error('Error tomando foto:', error);
      Alert.alert('Error', 'No se pudo tomar la foto');
    }
  };

  const handleSave = async () => {
    if (!profile.nombre.trim() || !profile.apellido.trim() || !profile.matricula.trim()) {
      Alert.alert('Error', 'Nombre, apellido y matrícula son obligatorios');
      return;
    }

    try {
      setSaving(true);
      await updateProfile(profile);
      setEditing(false);
      Alert.alert('Éxito', 'Perfil actualizado correctamente');
    } catch (error) {
      console.error('Error guardando perfil:', error);
      Alert.alert('Error', 'No se pudo actualizar el perfil');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={styles.accent.backgroundColor} />
        <Text style={[styles.text, { marginTop: 16 }]}>Cargando perfil...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.scrollContainer}>
      <Text style={styles.title}>Acerca del Observador</Text>

      {/* Foto de perfil */}
      <View style={styles.center}>
        {profile.foto_path ? (
          <Image 
            source={{ uri: profile.foto_path }} 
            style={styles.profileImage} 
          />
        ) : (
          <View style={[
            styles.profileImage, 
            { 
              backgroundColor: styles.secondary.backgroundColor,
              justifyContent: 'center',
              alignItems: 'center'
            }
          ]}>
            <Text style={[styles.text, { fontSize: 12, textAlign: 'center' }]}>
              Sin foto{'\n'}de perfil
            </Text>
          </View>
        )}
        
        {editing && (
          <View style={[styles.row, { marginTop: 10 }]}>
            <TouchableOpacity 
              style={[styles.button, { flex: 1, marginRight: 8 }]} 
              onPress={pickImage}
            >
              <Text style={styles.buttonText}>Galería</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.button, { flex: 1 }]} 
              onPress={takePhoto}
            >
              <Text style={styles.buttonText}>Cámara</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Información del perfil */}
      <View style={styles.card}>
        {editing ? (
          <>
            <Text style={styles.text}>Nombre *</Text>
            <TextInput
              style={styles.input}
              value={profile.nombre}
              onChangeText={(text) => setProfile(prev => ({ ...prev, nombre: text }))}
              placeholderTextColor={styles.textSecondary.color}
              placeholder="Tu nombre"
            />

            <Text style={styles.text}>Apellido *</Text>
            <TextInput
              style={styles.input}
              value={profile.apellido}
              onChangeText={(text) => setProfile(prev => ({ ...prev, apellido: text }))}
              placeholderTextColor={styles.textSecondary.color}
              placeholder="Tu apellido"
            />

            <Text style={styles.text}>Matrícula *</Text>
            <TextInput
              style={styles.input}
              value={profile.matricula}
              onChangeText={(text) => setProfile(prev => ({ ...prev, matricula: text }))}
              placeholderTextColor={styles.textSecondary.color}
              placeholder="Ej: 20241234"
            />

            <Text style={styles.text}>Frase Motivadora</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={profile.frase}
              onChangeText={(text) => setProfile(prev => ({ ...prev, frase: text }))}
              placeholder="Escribe una frase sobre la curiosidad científica y la observación del cielo..."
              placeholderTextColor={styles.textSecondary.color}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </>
        ) : (
          <>
            <Text style={styles.subtitle}>
              {profile.nombre} {profile.apellido}
            </Text>
            <Text style={[styles.text, { marginBottom: 12 }]}>
              Matrícula: {profile.matricula}
            </Text>
            
            {profile.frase ? (
              <View style={{
                backgroundColor: 'rgba(74, 111, 165, 0.1)',
                padding: 16,
                borderRadius: 8,
                borderLeftWidth: 4,
                borderLeftColor: styles.accent.backgroundColor
              }}>
                <Text style={[styles.text, { fontStyle: 'italic' }]}>
                  "{profile.frase}"
                </Text>
              </View>
            ) : (
              <Text style={styles.textSecondary}>
                No hay frase motivadora configurada
              </Text>
            )}
          </>
        )}
      </View>

      {/* Botones de acción */}
      <View style={styles.card}>
        {editing ? (
          <>
            <TouchableOpacity 
              style={[styles.button, styles.buttonSuccess]} 
              onPress={handleSave}
              disabled={saving}
            >
              <Text style={styles.buttonText}>
                {saving ? 'Guardando...' : 'Guardar Cambios'}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.button, { 
                backgroundColor: 'transparent', 
                borderWidth: 1, 
                borderColor: styles.textSecondary.color 
              }]}
              onPress={() => {
                setEditing(false);
                loadProfile(); // Recargar datos originales
              }}
              disabled={saving}
            >
              <Text style={[styles.buttonText, { color: styles.text.color }]}>
                Cancelar
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity 
            style={styles.button} 
            onPress={() => setEditing(true)}
          >
            <Text style={styles.buttonText}>Editar Perfil</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Información de la app */}
      <View style={styles.card}>
        <Text style={styles.subtitle}>App de Observaciones del Cielo</Text>
        <Text style={[styles.text, { marginBottom: 12 }]}>
          Esta aplicación permite registrar fenómenos y eventos visibles en el cielo 
          de forma rápida y sin conexión, diseñada específicamente para observadores 
          en República Dominicana.
        </Text>
        
        <Text style={[styles.text, { fontWeight: 'bold', marginBottom: 8 }]}>
          Características:
        </Text>
        <Text style={[styles.textSecondary, { marginBottom: 4 }]}>
          • Registro offline de observaciones
        </Text>
        <Text style={[styles.textSecondary, { marginBottom: 4 }]}>
          • Captura de ubicación GPS
        </Text>
        <Text style={[styles.textSecondary, { marginBottom: 4 }]}>
          • Fotos y notas de voz
        </Text>
        <Text style={[styles.textSecondary, { marginBottom: 4 }]}>
          • Interfaz con tema astronómico
        </Text>
        <Text style={[styles.textSecondary, { marginBottom: 4 }]}>
          • Protección de privacidad con borrado seguro
        </Text>
        <Text style={[styles.textSecondary, { marginBottom: 4 }]}>
          • Exportación de datos en JSON y CSV
        </Text>
        <Text style={[styles.textSecondary, { marginBottom: 4 }]}>
          • Mapa integrado con ubicaciones
        </Text>
        <Text style={[styles.textSecondary, { marginBottom: 4 }]}>
          • Filtros y búsqueda avanzada
        </Text>
        
        <Text style={[styles.textSecondary, { marginTop: 12, fontStyle: 'italic' }]}>
          Versión 1.0 - Desarrollado para aprendizaje móvil
        </Text>
      </View>

      {/* Información técnica */}
      <View style={styles.card}>
        <Text style={styles.subtitle}>Información Técnica</Text>
        <Text style={[styles.textSecondary, { marginBottom: 4 }]}>
          • Framework: React Native con Expo
        </Text>
        <Text style={[styles.textSecondary, { marginBottom: 4 }]}>
          • Base de datos: SQLite
        </Text>
        <Text style={[styles.textSecondary, { marginBottom: 4 }]}>
          • Navegación: React Navigation
        </Text>
        <Text style={[styles.textSecondary, { marginBottom: 4 }]}>
          • Mapas: React Native Maps
        </Text>
        <Text style={[styles.textSecondary, { marginBottom: 4 }]}>
          • Audio: Expo AV
        </Text>
        <Text style={[styles.textSecondary, { marginBottom: 4 }]}>
          • Cámara: Expo Camera
        </Text>
        <Text style={[styles.textSecondary, { marginBottom: 4 }]}>
          • Almacenamiento: Expo FileSystem
        </Text>
      </View>
    </ScrollView>
  );
}