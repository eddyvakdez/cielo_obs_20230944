import { useEffect, useState } from 'react';
import {
   Alert,
   Button,
   FlatList,
   Modal,
   RefreshControl,
   ScrollView,
   Text,
   TextInput,
   TouchableOpacity,
   View
} from 'react-native';
import { deleteAllObservations, getAllObservations } from '../database/db';
import { styles } from '../styles/theme';
import { exportUtils } from '../utils/exportUtils';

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

export default function HomeScreen({ navigation }) {
  const [observations, setObservations] = useState([]);
  const [filteredObservations, setFilteredObservations] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showExportOptions, setShowExportOptions] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [filters, setFilters] = useState({
    categoria: '',
    condiciones_cielo: '',
    fecha_desde: '',
    fecha_hasta: '',
  });

  // Cargar observaciones
  const loadObservations = async () => {
    try {
      const data = await getAllObservations();
      setObservations(data);
      applyFilters(data, searchQuery, filters);
    } catch (error) {
      console.error('Error cargando observaciones:', error);
      Alert.alert('Error', 'No se pudieron cargar las observaciones');
    }
  };

  // Aplicar filtros y búsqueda
  const applyFilters = (data, query, filterConfig) => {
    let filtered = data;

    // Búsqueda por texto
    if (query.trim()) {
      filtered = filtered.filter(obs =>
        obs.titulo.toLowerCase().includes(query.toLowerCase()) ||
        obs.descripcion?.toLowerCase().includes(query.toLowerCase()) ||
        obs.ubicacion_texto?.toLowerCase().includes(query.toLowerCase())
      );
    }

    // Filtros
    if (filterConfig.categoria) {
      filtered = filtered.filter(obs => obs.categoria === filterConfig.categoria);
    }

    if (filterConfig.condiciones_cielo) {
      filtered = filtered.filter(obs => obs.condiciones_cielo === filterConfig.condiciones_cielo);
    }

    if (filterConfig.fecha_desde) {
      filtered = filtered.filter(obs => new Date(obs.fecha_hora) >= new Date(filterConfig.fecha_desde));
    }

    if (filterConfig.fecha_hasta) {
      filtered = filtered.filter(obs => new Date(obs.fecha_hora) <= new Date(filterConfig.fecha_hasta));
    }

    setFilteredObservations(filtered);
  };

  // Obtener categorías únicas
  const categoriasUnicas = [...new Set(observations.map(obs => obs.categoria))];
  const condicionesUnicas = [...new Set(observations.map(obs => obs.condiciones_cielo))];

  // Efecto para aplicar filtros cuando cambian
  useEffect(() => {
    applyFilters(observations, searchQuery, filters);
  }, [searchQuery, filters, observations]);

  const clearFilters = () => {
    setSearchQuery('');
    setFilters({
      categoria: '',
      condiciones_cielo: '',
      fecha_desde: '',
      fecha_hasta: '',
    });
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadObservations();
    setRefreshing(false);
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadObservations);
    return unsubscribe;
  }, [navigation]);

  const handleDeleteAll = () => {
    Alert.alert(
      'Borrar Todo',
      '¿Estás seguro de que quieres eliminar TODAS las observaciones? Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Borrar Todo',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAllObservations();
              await loadObservations();
              Alert.alert('Éxito', 'Todas las observaciones han sido eliminadas');
            } catch (error) {
              Alert.alert('Error', 'No se pudieron eliminar las observaciones');
            }
          },
        },
      ]
    );
  };

  // FUNCIONES DE EXPORTACIÓN BÁSICA (SIN EXPO-SHARING)
  const handleExport = async (format) => {
    try {
      setExporting(true);
      setShowExportOptions(false);

      let fileInfo;
      
      if (format === 'json') {
        fileInfo = await exportUtils.exportToJSON();
      } else if (format === 'csv') {
        fileInfo = await exportUtils.exportToCSV();
      }

      // En lugar de compartir, mostramos un alert con la información
      Alert.alert(
        '✅ Exportación Completada', 
        `Archivo ${format.toUpperCase()} guardado localmente.\n\nTotal: ${observations.length} observaciones exportadas.\n\nRuta del archivo:\n${fileInfo.fileUri}`,
        [
          { 
            text: 'Ver Datos', 
            onPress: () => {
              Alert.alert(
                'Datos Exportados',
                `Primeros 500 caracteres:\n\n${fileInfo.data.substring(0, 500)}...`,
                [{ text: 'OK' }]
              );
            }
          },
          { text: 'OK' }
        ]
      );
      
    } catch (error) {
      console.error('Error en exportación:', error);
      Alert.alert('❌ Error', `No se pudieron exportar las observaciones: ${error.message}`);
    } finally {
      setExporting(false);
    }
  };

  const handleExportSingle = async (observation) => {
    try {
      setExporting(true);
      
      const fileInfo = await exportUtils.exportObservationAsImage(observation);
      
      Alert.alert(
        '✅ Observación Exportada', 
        `Datos de la observación guardados localmente.\n\nArchivo: ${fileInfo.fileUri}`,
        [
          { 
            text: 'Ver Datos', 
            onPress: () => {
              Alert.alert(
                'Datos de Observación',
                fileInfo.data,
                [{ text: 'OK' }]
              );
            }
          },
          { text: 'OK' }
        ]
      );
      
    } catch (error) {
      console.error('Error exportando observación individual:', error);
      Alert.alert('❌ Error', 'No se pudo exportar la observación');
    } finally {
      setExporting(false);
    }
  };

  const renderObservationItem = ({ item }) => (
    <TouchableOpacity
      style={styles.listItem}
      onPress={() => navigation.navigate('Detalle', { observation: item })}
    >
      <View style={{ flex: 1 }}>
        <Text style={[styles.text, { fontWeight: 'bold' }]}>{item.titulo}</Text>
        <Text style={styles.textSecondary}>
          {new Date(item.fecha_hora).toLocaleDateString()} • {item.categoria}
        </Text>
        <Text style={styles.textSecondary}>{item.condiciones_cielo}</Text>
      </View>
      
      <View style={[styles.row, { alignItems: 'center' }]}>
        <TouchableOpacity
          style={{ padding: 8, marginRight: 8 }}
          onPress={() => handleExportSingle(item)}
          disabled={exporting}
        >
          <Text style={styles.textSecondary}>📤</Text>
        </TouchableOpacity>
        <Text style={styles.textSecondary}>→</Text>
      </View>
    </TouchableOpacity>
  );

  const renderFilterModal = () => (
    <Modal
      visible={showFilters}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowFilters(false)}
    >
      <View style={styles.container}>
        <View style={[styles.row, styles.spaceBetween, { marginBottom: 20 }]}>
          <Text style={styles.title}>Filtros</Text>
          <TouchableOpacity onPress={() => setShowFilters(false)}>
            <Text style={[styles.text, { fontSize: 24 }]}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView>
          {/* Filtro por categoría */}
          <Text style={styles.subtitle}>Categoría</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
            <TouchableOpacity
              style={[
                {
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 20,
                  marginRight: 8,
                  borderWidth: 1,
                },
                !filters.categoria
                  ? { backgroundColor: styles.accent.backgroundColor, borderColor: styles.accent.backgroundColor }
                  : { backgroundColor: 'transparent', borderColor: styles.textSecondary.color }
              ]}
              onPress={() => setFilters(prev => ({ ...prev, categoria: '' }))}
            >
              <Text
                style={[
                  { fontSize: 14 },
                  !filters.categoria
                    ? { color: styles.text.color, fontWeight: 'bold' }
                    : { color: styles.textSecondary.color }
                ]}
              >
                Todas
              </Text>
            </TouchableOpacity>
            {categoriasUnicas.map(cat => (
              <TouchableOpacity
                key={cat}
                style={[
                  {
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                    borderRadius: 20,
                    marginRight: 8,
                    borderWidth: 1,
                  },
                  filters.categoria === cat
                    ? { backgroundColor: styles.accent.backgroundColor, borderColor: styles.accent.backgroundColor }
                    : { backgroundColor: 'transparent', borderColor: styles.textSecondary.color }
                ]}
                onPress={() => setFilters(prev => ({ ...prev, categoria: cat }))}
              >
                <Text
                  style={[
                    { fontSize: 14 },
                    filters.categoria === cat
                      ? { color: styles.text.color, fontWeight: 'bold' }
                      : { color: styles.textSecondary.color }
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Filtro por condiciones del cielo */}
          <Text style={styles.subtitle}>Condiciones del Cielo</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
            <TouchableOpacity
              style={[
                {
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 20,
                  marginRight: 8,
                  borderWidth: 1,
                },
                !filters.condiciones_cielo
                  ? { backgroundColor: styles.accent.backgroundColor, borderColor: styles.accent.backgroundColor }
                  : { backgroundColor: 'transparent', borderColor: styles.textSecondary.color }
              ]}
              onPress={() => setFilters(prev => ({ ...prev, condiciones_cielo: '' }))}
            >
              <Text
                style={[
                  { fontSize: 14 },
                  !filters.condiciones_cielo
                    ? { color: styles.text.color, fontWeight: 'bold' }
                    : { color: styles.textSecondary.color }
                ]}
              >
                Todas
              </Text>
            </TouchableOpacity>
            {condicionesUnicas.map(cond => (
              <TouchableOpacity
                key={cond}
                style={[
                  {
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                    borderRadius: 20,
                    marginRight: 8,
                    borderWidth: 1,
                  },
                  filters.condiciones_cielo === cond
                    ? { backgroundColor: styles.accent.backgroundColor, borderColor: styles.accent.backgroundColor }
                    : { backgroundColor: 'transparent', borderColor: styles.textSecondary.color }
                ]}
                onPress={() => setFilters(prev => ({ ...prev, condiciones_cielo: cond }))}
              >
                <Text
                  style={[
                    { fontSize: 14 },
                    filters.condiciones_cielo === cond
                      ? { color: styles.text.color, fontWeight: 'bold' }
                      : { color: styles.textSecondary.color }
                  ]}
                >
                  {cond}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Filtro por fecha */}
          <Text style={styles.subtitle}>Rango de Fechas</Text>
          <View style={[styles.row, { marginBottom: 16 }]}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={styles.text}>Desde:</Text>
              <TextInput
                style={styles.input}
                value={filters.fecha_desde}
                onChangeText={(text) => setFilters(prev => ({ ...prev, fecha_desde: text }))}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={styles.textSecondary.color}
              />
            </View>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={styles.text}>Hasta:</Text>
              <TextInput
                style={styles.input}
                value={filters.fecha_hasta}
                onChangeText={(text) => setFilters(prev => ({ ...prev, fecha_hasta: text }))}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={styles.textSecondary.color}
              />
            </View>
          </View>

          {/* Botones de acción */}
          <TouchableOpacity
            style={[styles.button, styles.buttonDanger, { marginBottom: 8 }]}
            onPress={clearFilters}
          >
            <Text style={styles.buttonText}>Limpiar Filtros</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.buttonSuccess]}
            onPress={() => setShowFilters(false)}
          >
            <Text style={styles.buttonText}>Aplicar Filtros</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </Modal>
  );

  const renderExportModal = () => (
    <Modal
      visible={showExportOptions}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowExportOptions(false)}
    >
      <View style={styles.container}>
        <View style={[styles.row, styles.spaceBetween, { marginBottom: 20 }]}>
          <Text style={styles.title}>Exportar Observaciones</Text>
          <TouchableOpacity onPress={() => setShowExportOptions(false)}>
            <Text style={[styles.text, { fontSize: 24 }]}>✕</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.text, { marginBottom: 20, textAlign: 'center' }]}>
          Exportar {filteredObservations.length} observación(es)
        </Text>

        <Text style={[styles.textSecondary, { marginBottom: 16, textAlign: 'center' }]}>
          Los archivos se guardarán localmente en el dispositivo
        </Text>

        <TouchableOpacity
          style={[styles.button, { marginBottom: 12 }]}
          onPress={() => handleExport('json')}
          disabled={exporting || filteredObservations.length === 0}
        >
          <Text style={styles.buttonText}>
            {exporting ? '📊 Exportando...' : '📊 Exportar como JSON'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { marginBottom: 12 }]}
          onPress={() => handleExport('csv')}
          disabled={exporting || filteredObservations.length === 0}
        >
          <Text style={styles.buttonText}>
            {exporting ? '📝 Exportando...' : '📝 Exportar como CSV'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { 
            backgroundColor: 'transparent', 
            borderWidth: 1, 
            borderColor: styles.textSecondary.color 
          }]}
          onPress={() => setShowExportOptions(false)}
          disabled={exporting}
        >
          <Text style={[styles.buttonText, { color: styles.text.color }]}>
            Cancelar
          </Text>
        </TouchableOpacity>

        {filteredObservations.length === 0 && (
          <Text style={[styles.textSecondary, { textAlign: 'center', marginTop: 16 }]}>
            No hay observaciones para exportar
          </Text>
        )}

        {filteredObservations.length > 0 && (
          <View style={[styles.card, { marginTop: 16 }]}>
            <Text style={[styles.text, { fontSize: 12 }]}>
              💡 Los archivos se guardan en el almacenamiento interno de la app y se muestran en un mensaje con la ubicación.
            </Text>
          </View>
        )}
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.row, styles.spaceBetween, { marginBottom: 16 }]}>
        <Text style={styles.title}>Observaciones del Cielo</Text>
        <View style={styles.row}>
          <Button
            title="Mapa"
            onPress={() => navigation.navigate('Mapa')}
            color={styles.button.backgroundColor}
            style={{ marginRight: 8 }}
          />
          <Button
            title="Exportar"
            onPress={() => setShowExportOptions(true)}
            color={styles.button.backgroundColor}
            disabled={observations.length === 0 || exporting}
            style={{ marginRight: 8 }}
          />
          <Button
            title="Acerca de"
            onPress={() => navigation.navigate('AcercaDe')}
            color={styles.button.backgroundColor}
          />
        </View>
      </View>

      {/* Barra de búsqueda y filtros */}
      <View style={{ marginBottom: 16 }}>
        <TextInput
          style={styles.input}
          placeholder="Buscar en títulos, descripciones, ubicaciones..."
          placeholderTextColor={styles.textSecondary.color}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        
        <View style={[styles.row, { marginTop: 8 }]}>
          <TouchableOpacity
            style={[styles.button, { flex: 1, marginRight: 8 }]}
            onPress={() => setShowFilters(true)}
          >
            <Text style={styles.buttonText}>🔍 Filtros</Text>
          </TouchableOpacity>
          
          {(searchQuery || Object.values(filters).some(f => f)) && (
            <TouchableOpacity
              style={[styles.button, styles.buttonDanger, { flex: 1, marginLeft: 8 }]}
              onPress={clearFilters}
            >
              <Text style={styles.buttonText}>Limpiar</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Estadísticas */}
      <View style={[styles.card, { marginBottom: 16 }]}>
        <Text style={styles.text}>
          Mostrando {filteredObservations.length} de {observations.length} observaciones
        </Text>
        {(searchQuery || Object.values(filters).some(f => f)) && (
          <Text style={styles.textSecondary}>
            Filtros activos: 
            {searchQuery && ` búsqueda: "${searchQuery}"`}
            {filters.categoria && ` categoría: ${filters.categoria}`}
            {filters.condiciones_cielo && ` cielo: ${filters.condiciones_cielo}`}
          </Text>
        )}
      </View>

      {/* Lista */}
      {filteredObservations.length === 0 ? (
        <View style={[styles.center, { flex: 1 }]}>
          <Text style={[styles.text, { textAlign: 'center', marginBottom: 20 }]}>
            {observations.length === 0 
              ? 'No hay observaciones registradas\nPresiona + para crear la primera'
              : 'No hay observaciones que coincidan\ncon los filtros aplicados'
            }
          </Text>
        </View>
      ) : (
        <>
          <FlatList
            data={filteredObservations}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderObservationItem}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[styles.accent.backgroundColor]}
              />
            }
          />
        </>
      )}

      {/* Botón de borrar todo */}
      {observations.length > 0 && (
        <View style={{ marginTop: 16 }}>
          <Button
            title={`Borrar Todo (${observations.length})`}
            onPress={handleDeleteAll}
            color={styles.buttonDanger.backgroundColor}
          />
        </View>
      )}

      {/* FAB para nueva observación */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('NuevaObservacion')}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* Modales */}
      {renderFilterModal()}
      {renderExportModal()}
    </View>
  );
}