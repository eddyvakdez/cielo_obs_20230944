import { Camera } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import { useEffect, useRef, useState } from 'react';
import {
   Alert,
   Image,
   Text,
   TouchableOpacity,
   View
} from 'react-native';
import { styles } from '../styles/theme';

export default function CameraScreen({ navigation, route }) {
  const cameraRef = useRef(null);
  const [hasPermission, setHasPermission] = useState(null);
  const [type, setType] = useState(Camera.Constants.Type.back);
  const [photo, setPhoto] = useState(null);
  const [flashMode, setFlashMode] = useState(Camera.Constants.FlashMode.off);

  useEffect(() => {
    (async () => {
      const { status: cameraStatus } = await Camera.requestCameraPermissionsAsync();
      const { status: mediaStatus } = await MediaLibrary.requestPermissionsAsync();
      
      setHasPermission(cameraStatus === 'granted' && mediaStatus === 'granted');
    })();
  }, []);

  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          exif: true,
        });
        setPhoto(photo.uri);
      } catch (error) {
        console.error('Error tomando foto:', error);
        Alert.alert('Error', 'No se pudo tomar la foto');
      }
    }
  };

  const savePhoto = async () => {
    if (photo) {
      try {
        // Guardar en la librería de medios
        await MediaLibrary.createAssetAsync(photo);
        
        // Retornar la URI al componente padre
        if (route.params?.onPhotoTaken) {
          route.params.onPhotoTaken(photo);
        }
        
        navigation.goBack();
      } catch (error) {
        console.error('Error guardando foto:', error);
        Alert.alert('Error', 'No se pudo guardar la foto');
      }
    }
  };

  const retakePicture = () => {
    setPhoto(null);
  };

  const toggleFlash = () => {
    setFlashMode(
      flashMode === Camera.Constants.FlashMode.off
        ? Camera.Constants.FlashMode.on
        : Camera.Constants.FlashMode.off
    );
  };

  const toggleCameraType = () => {
    setType(
      type === Camera.Constants.Type.back
        ? Camera.Constants.Type.front
        : Camera.Constants.Type.back
    );
  };

  if (hasPermission === null) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.text}>Solicitando permisos...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.text}>Sin acceso a la cámara</Text>
        <TouchableOpacity style={styles.button} onPress={() => navigation.goBack()}>
          <Text style={styles.buttonText}>Volver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {!photo ? (
        <Camera
          ref={cameraRef}
          style={{ flex: 1 }}
          type={type}
          flashMode={flashMode}
          ratio="16:9"
        >
          <View
            style={{
              flex: 1,
              backgroundColor: 'transparent',
              justifyContent: 'flex-end',
              padding: 20,
            }}
          >
            {/* Controles superiores */}
            <View style={[styles.row, styles.spaceBetween, { marginBottom: 20 }]}>
              <TouchableOpacity
                style={{
                  padding: 12,
                  backgroundColor: 'rgba(0,0,0,0.5)',
                  borderRadius: 25,
                }}
                onPress={toggleFlash}
              >
                <Text style={{ color: 'white', fontSize: 18 }}>
                  {flashMode === Camera.Constants.FlashMode.on ? '⚡' : '⚡❌'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  padding: 12,
                  backgroundColor: 'rgba(0,0,0,0.5)',
                  borderRadius: 25,
                }}
                onPress={toggleCameraType}
              >
                <Text style={{ color: 'white', fontSize: 18 }}>🔄</Text>
              </TouchableOpacity>
            </View>

            {/* Controles inferiores */}
            <View style={[styles.row, styles.center, { marginBottom: 30 }]}>
              <TouchableOpacity
                style={{
                  width: 70,
                  height: 70,
                  borderRadius: 35,
                  backgroundColor: 'white',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                onPress={takePicture}
              >
                <View
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 30,
                    backgroundColor: 'white',
                    borderWidth: 2,
                    borderColor: 'black',
                  }}
                />
              </TouchableOpacity>
            </View>
          </View>
        </Camera>
      ) : (
        <View style={{ flex: 1 }}>
          <Image
            source={{ uri: photo }}
            style={{ flex: 1 }}
            resizeMode="contain"
          />
          <View
            style={{
              position: 'absolute',
              bottom: 30,
              left: 0,
              right: 0,
              flexDirection: 'row',
              justifyContent: 'space-around',
              paddingHorizontal: 20,
            }}
          >
            <TouchableOpacity
              style={[styles.button, { flex: 1, marginRight: 10 }]}
              onPress={retakePicture}
            >
              <Text style={styles.buttonText}>Retomar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.buttonSuccess, { flex: 1 }]}
              onPress={savePhoto}
            >
              <Text style={styles.buttonText}>Usar Foto</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Botón de cerrar */}
      <TouchableOpacity
        style={{
          position: 'absolute',
          top: 40,
          left: 20,
          padding: 12,
          backgroundColor: 'rgba(0,0,0,0.5)',
          borderRadius: 25,
        }}
        onPress={() => navigation.goBack()}
      >
        <Text style={{ color: 'white', fontSize: 18 }}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}