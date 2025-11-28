import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { initDatabase } from './database/db';
import { styles } from './styles/theme';

// Importar pantallas
import AboutScreen from './screens/AboutScreen';
import CameraScreen from './screens/CameraScreen';
import DetailScreen from './screens/DetailScreen';
import HomeScreen from './screens/HomeScreen';
import MapScreen from './screens/MapScreen';
import NewObservationScreen from './screens/NewObservationScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  const [dbInitialized, setDbInitialized] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        console.log('Inicializando base de datos...');
        await initDatabase();
        setDbInitialized(true);
        console.log('Base de datos inicializada correctamente');
      } catch (error) {
        console.error('Error inicializando la base de datos:', error);
        Alert.alert('Error', 'No se pudo inicializar la aplicación');
      } finally {
        setLoading(false);
      }
    };

    initializeApp();
  }, []);

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={styles.accent.backgroundColor} />
        <Text style={[styles.text, { marginTop: 16, textAlign: 'center' }]}>
          Inicializando{'\n'}App de Observaciones del Cielo
        </Text>
      </View>
    );
  }

  const screenOptions = {
    headerStyle: {
      backgroundColor: styles.primary.backgroundColor,
    },
    headerTintColor: styles.text.color,
    headerTitleStyle: {
      fontWeight: 'bold',
    },
    contentStyle: {
      backgroundColor: styles.primary.backgroundColor,
    },
  };

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator screenOptions={screenOptions}>
        <Stack.Screen 
          name="Inicio" 
          component={HomeScreen}
          options={{
            title: 'Observaciones del Cielo',
          }}
        />
        <Stack.Screen 
          name="NuevaObservacion" 
          component={NewObservationScreen}
          options={{
            title: 'Nueva Observación',
          }}
        />
        <Stack.Screen 
          name="Detalle" 
          component={DetailScreen}
          options={{
            title: 'Detalle de Observación',
          }}
        />
        <Stack.Screen 
          name="AcercaDe" 
          component={AboutScreen}
          options={{
            title: 'Acerca de',
          }}
        />
        <Stack.Screen 
          name="Camara" 
          component={CameraScreen}
          options={{
            title: 'Tomar Foto',
            headerShown: false,
          }}
        />
        <Stack.Screen 
          name="Mapa" 
          component={MapScreen}
          options={{
            title: 'Mapa de Observaciones',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}