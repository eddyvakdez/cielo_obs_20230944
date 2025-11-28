import { Dimensions, StyleSheet } from 'react-native';

const { width, height } = Dimensions.get('window');

export const colors = {
  primary: '#0f1a2b',      // Azul noche oscuro
  secondary: '#1e2d47',    // Azul noche medio
  accent: '#4a6fa5',       // Azul acento
  text: '#ffffff',         // Texto blanco
  textSecondary: '#cccccc', // Texto gris claro
  success: '#4CAF50',      // Verde
  danger: '#f44336',       // Rojo
  warning: '#FF9800'       // Naranja
};

export const styles = StyleSheet.create({
  // Contenedores
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    padding: 16,
  },
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: colors.primary,
    padding: 16,
  },
  
  // Textos
  title: {
    fontSize: 24,
    color: colors.text,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 18,
    color: colors.text,
    fontWeight: '600',
    marginBottom: 12,
  },
  text: {
    fontSize: 16,
    color: colors.text,
    marginBottom: 8,
  },
  textSecondary: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  
  // Tarjetas
  card: {
    backgroundColor: colors.secondary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  
  // Inputs
  input: {
    backgroundColor: colors.secondary,
    color: colors.text,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2d3e5d',
    marginBottom: 12,
    fontSize: 16,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  picker: {
    backgroundColor: colors.secondary,
    color: colors.text,
    borderRadius: 8,
    marginBottom: 12,
  },
  
  // Botones
  button: {
    backgroundColor: colors.accent,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 8,
  },
  buttonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDanger: {
    backgroundColor: colors.danger,
  },
  buttonSuccess: {
    backgroundColor: colors.success,
  },
  
  // FAB (Floating Action Button)
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    backgroundColor: colors.accent,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  fabText: {
    color: colors.text,
    fontSize: 24,
    fontWeight: 'bold',
  },
  
  // Imágenes
  image: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginVertical: 8,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignSelf: 'center',
    marginBottom: 16,
  },
  
  // Listas
  listItem: {
    backgroundColor: colors.secondary,
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  // Utilidades
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  spaceBetween: {
    justifyContent: 'space-between',
  },
});

export { colors, styles };
