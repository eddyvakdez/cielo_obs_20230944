import { Audio } from 'expo-av';

export class AudioRecorder {
  constructor() {
    this.recording = null;
    this.sound = null;
    this.isRecording = false;
  }

  // Solicitar permisos
  async requestPermissions() {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Permiso de audio denegado');
      }
      
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
      
      return true;
    } catch (error) {
      console.error('Error solicitando permisos de audio:', error);
      throw error;
    }
  }

  // Iniciar grabación
  async startRecording() {
    try {
      await this.requestPermissions();
      
      if (this.recording) {
        await this.stopRecording();
      }

      const recordingOptions = {
        android: {
          extension: '.m4a',
          outputFormat: Audio.RECORDING_OPTION_ANDROID_OUTPUT_FORMAT_MPEG_4,
          audioEncoder: Audio.RECORDING_OPTION_ANDROID_AUDIO_ENCODER_AAC,
          sampleRate: 44100,
          numberOfChannels: 2,
          bitRate: 128000,
        },
        ios: {
          extension: '.m4a',
          outputFormat: Audio.RECORDING_OPTION_IOS_OUTPUT_FORMAT_MPEG4AAC,
          audioQuality: Audio.RECORDING_OPTION_IOS_AUDIO_QUALITY_HIGH,
          sampleRate: 44100,
          numberOfChannels: 2,
          bitRate: 128000,
          linearPCMBitDepth: 16,
          linearPCMIsBigEndian: false,
          linearPCMIsFloat: false,
        },
      };

      const { recording } = await Audio.Recording.createAsync(
        recordingOptions,
        null,
        100
      );

      this.recording = recording;
      this.isRecording = true;
      
      return recording;
    } catch (error) {
      console.error('Error iniciando grabación:', error);
      throw error;
    }
  }

  // Detener grabación
  async stopRecording() {
    if (!this.recording) {
      return null;
    }

    try {
      await this.recording.stopAndUnloadAsync();
      const uri = this.recording.getURI();
      
      this.recording = null;
      this.isRecording = false;
      
      return uri;
    } catch (error) {
      console.error('Error deteniendo grabación:', error);
      throw error;
    }
  }

  // Reproducir audio
  async playSound(uri) {
    try {
      if (this.sound) {
        await this.sound.unloadAsync();
      }

      const { sound } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: true }
      );

      this.sound = sound;
      
      return new Promise((resolve) => {
        sound.setOnPlaybackStatusUpdate((status) => {
          if (status.didJustFinish) {
            resolve();
          }
        });
      });
    } catch (error) {
      console.error('Error reproduciendo audio:', error);
      throw error;
    }
  }

  // Detener reproducción
  async stopSound() {
    if (this.sound) {
      await this.sound.stopAsync();
      await this.sound.unloadAsync();
      this.sound = null;
    }
  }

  // Limpiar recursos
  async cleanup() {
    if (this.isRecording) {
      await this.stopRecording();
    }
    if (this.sound) {
      await this.stopSound();
    }
  }
}

export const audioRecorder = new AudioRecorder();